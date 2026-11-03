import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Check, Clock, Users, CalendarDays, Loader2, AlertCircle } from "lucide-react";
import { services as defaultServices, Service } from "@/content/saay";
import { CtaButton } from "@/components/saay/Cta";
import { Wave, WaveRule } from "@/components/saay/Wave";
import { fetchSheetData, submitBooking, SheetData } from "@/lib/google-sheets";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/booking")({
  validateSearch: (search: Record<string, unknown>): { service?: string } =>
    typeof search["service"] === "string" ? { service: search["service"] as string } : {},
  head: () => ({
    meta: [
      { title: "Book a Space at SAAY — Meeting Rooms & Shared Desks" },
      {
        name: "description",
        content:
          "Reserve a meeting room or a seat in the shared space at SAAY. Pick your service, date and time in a few simple steps.",
      },
      { property: "og:title", content: "Book a Space at SAAY" },
      {
        property: "og:description",
        content: "Choose a room, pick a time, and we'll keep it ready for you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BookingPage,
});

interface DynamicService extends Service {
  backendId?: string;
  sheetCapacity: number;
  hourlyRate: number;
  rate3h: number;
  rate6h: number;
  fullDayRate: number;
}

// ── Date normalizer ─────────────────────────────────────────────────────────
export const normalizeDate = (dateVal: string | undefined): string => {
  if (!dateVal) return "";
  const str = String(dateVal).trim();
  
  if (str.includes('T') || str.includes('Z')) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  const parts = str.split(/[\/\-]/);
  if (parts.length === 3) {
    const [p0Str, p1Str, p2Str] = parts as [string, string, string];
    if (p2Str.length === 4) {
      const p0 = parseInt(p0Str, 10);
      const p1 = parseInt(p1Str, 10);
      let month = p0, day = p1;
      if (p0 > 12) { day = p0; month = p1; }
      else if (p1 > 12) { month = p0; day = p1; }
      return `${p2Str}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    } else if (p0Str.length === 4) {
      return `${p0Str}-${p1Str.padStart(2, '0')}-${p2Str.padStart(2, '0')}`;
    }
  }

  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  return str;
};

// ── Time parser ──────────────────────────────────────────────────────────────
export const parseTimeToMinutes = (timeStr: string): number => {
  if (!timeStr) return 0;
  const str = String(timeStr).trim();

  // If it's an ISO timestamp from Google Sheets, parse as local Date
  if (str.includes('Z') || str.includes('T')) {
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      return d.getHours() * 60 + d.getMinutes();
    }
  }

  const upper = str.toUpperCase();
  if (upper === "12:00 AM" || upper === "00:00" || upper === "24:00" || upper === "MIDNIGHT") {
    return 1440;
  }

  const timeRegex = /(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM|am|pm)?/i;
  const match = str.match(timeRegex);
  
  if (match) {
    let hours = parseInt(match[1]!, 10);
    const minutes = parseInt(match[2]!, 10);
    const ampm = match[3] ? match[3].toUpperCase() : null;

    if (ampm === "PM" && hours < 12) hours += 12;
    if (ampm === "AM" && hours === 12) hours = 0;
    
    return hours * 60 + minutes;
  }

  return 0;
};

const formatTime12Hour = (decimalHours: number) => {
  if (decimalHours === 24) return "12:00 AM (Midnight)";
  const h = Math.floor(decimalHours);
  const m = Math.round((decimalHours - h) * 60);
  const period = h >= 12 && h < 24 ? "PM" : "AM";
  let displayH = h % 12;
  if (displayH === 0) displayH = 12;
  return `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
};

const generateTimeOptions = () => {
  const options = [];
  for (let h = 8; h <= 24; h++) {
    for (let m = 0; m < 60; m += 15) {
      if (h === 24 && m > 0) break;
      const decimal = h + m / 60;
      options.push({
        value: `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`,
        label: formatTime12Hour(decimal),
        decimal,
      });
    }
  }
  return options;
};

const timeOptions = generateTimeOptions();

// ── Availability Algorithm ───────────────────────────────
export const computeAvailability = (
  bookingsData: string[][],
  targetDate: string,
  serviceName: string,
  reqStart: number,
  reqEnd: number,
  capacity: number,
  excludeBookingId?: string | null
) => {
  // 1. Filter for exact Date and Service match
  const relevantBookings = bookingsData.filter((row) => {
    // If we're editing a booking, ignore its row (ID is at index 9)
    if (excludeBookingId && row[9] === excludeBookingId) return false;
    
    const normBDate = normalizeDate(row[4]);
    const normDate = normalizeDate(targetDate);
    const normBSvc = String(row[3] ?? "").trim().toLowerCase();
    const normSvc = serviceName.trim().toLowerCase();
    return normBDate === normDate && normBSvc === normSvc;
  });

  const overlappingBookings = relevantBookings.filter((row) => {
    const bStart = parseTimeToMinutes(row[5] ?? "");
    const bEnd = parseTimeToMinutes(row[6] ?? "");
    return reqStart < bEnd && reqEnd > bStart;
  });

  let isValid = false;
  if (capacity <= 1) {
    isValid = overlappingBookings.length === 0;
  } else {
    const uniqueOccupied = new Set<string>();
    let unlabelledCount = 0;
    
    overlappingBookings.forEach((row) => {
      const label = String(row[8] ?? "").trim();
      if (label.startsWith("Desk ")) {
        uniqueOccupied.add(label);
      } else {
        unlabelledCount++;
      }
    });

    isValid = (uniqueOccupied.size + unlabelledCount) < capacity;
  }

  return { isValid, overlappingBookings };
};

function BookingPage() {
  const search = useSearch({ from: "/booking" });
  const { user } = useAuth();

  const [sheetData, setSheetData] = useState<SheetData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [bookingConflict, setBookingConflict] = useState(false);

  const [activeTab, setActiveTab] = useState<"book" | "upcoming">("book");
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [myBookings, setMyBookings] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);

  const fetchMyBookings = async () => {
    setIsLoadingBookings(true);
    try {
      const res = await apiFetch("/api/booking/mybookings");
      if (res.ok) {
        const data = await res.json();
        setMyBookings(data);
      }
    } catch (err) {
      console.error("Failed to fetch my bookings", err);
    } finally {
      setIsLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (activeTab === "upcoming") {
      fetchMyBookings();
    }
  }, [activeTab]);

  const [selected, setSelected] = useState(
    defaultServices.find((s) => s.id === search.service)?.id ?? defaultServices[0]!.id,
  );

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [duration, setDuration] = useState(2);
  const [is6HourPass, setIs6HourPass] = useState(false);
  const [isFullDay, setIsFullDay] = useState(false);
  const [meeting25Capacity, setMeeting25Capacity] = useState<20 | 25>(20);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (user) {
      setFullName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleEditBooking = (booking: any) => {
    // Populate form with booking details
    setEditingBookingId(booking.id);
    setDate(booking.date);
    setStartTime(booking.startTime);
    setEndTime(booking.endTime);
    // Find matching service using backendId or name (if dynamicServices has it)
    const matchedService = dynamicServices.find(s => s.backendId === booking.desk.service.id || s.name === booking.desk.service.name);
    if (matchedService) {
      setSelected(matchedService.id);
    }
    
    // We should compute duration
    const sMins = parseTime(booking.startTime);
    const eMins = parseTime(booking.endTime);
    let dur = eMins - sMins;
    if (dur <= 0) dur += 24;
    setDuration(dur);
    
    setActiveTab("book");
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      const res = await apiFetch(`/api/booking/${bookingId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchMyBookings(); // Refresh list
      } else {
        alert("Failed to cancel booking.");
      }
    } catch (err) {
      console.error(err);
      alert("Error canceling booking.");
    }
  };

  useEffect(() => {
    fetchSheetData()
      .then(data => {
        setSheetData(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const dynamicServices: DynamicService[] = defaultServices.map(ds => {
    let matchedSettings = sheetData?.settings.slice(1).find(row => row[0] === ds.name);
    if (!matchedSettings) {
      return {
        ...ds,
        sheetCapacity: 1, // Fallback
        hourlyRate: 0,
        rate3h: 0,
        rate6h: 0,
        fullDayRate: 0,
      };
    }
    return {
      ...ds,
      backendId: matchedSettings[6] || "",
      sheetCapacity: parseInt(matchedSettings[1] ?? "") || 1,
      hourlyRate: parseInt(matchedSettings[2] ?? "") || 0,
      rate3h: parseInt(matchedSettings[3] ?? "") || 0,
      rate6h: parseInt(matchedSettings[4] ?? "") || 0,
      fullDayRate: parseInt(matchedSettings[5] ?? "") || 0,
    };
  });

  const service = dynamicServices.find((s) => s.id === selected) ?? dynamicServices[0]!;

  const calculateDynamicPrice = (srv: DynamicService, dur: number) => {
    if (dur >= 8 && srv.fullDayRate) {
      return `${srv.fullDayRate} LE`;
    } else if (dur === 6 && srv.rate6h) {
      return `${srv.rate6h} LE`;
    } else if (dur === 3 && srv.rate3h) {
      return `${srv.rate3h} LE`;
    } else if (srv.hourlyRate) {
      return `${dur * srv.hourlyRate} LE`;
    }
    return "Price on request";
  };

  const currentPrice = service ? calculateDynamicPrice(service, duration) : "Price on request";

  const parseTime = (timeStr: string) => {
    if (timeStr === "24:00" || timeStr === "00:00") return 24;
    const [h, m] = timeStr.split(":").map(Number);
    return (h || 0) + (m || 0) / 60;
  };

  const formatTime = (decimalHours: number) => {
    if (decimalHours === 24) return "24:00";
    let h = Math.floor(decimalHours);
    const m = Math.round((decimalHours - h) * 60);
    h = h % 24;
    if (h < 0) h += 24;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
  };

  const isSlotAvailable = (slotDecimal: number) => {
    if (!sheetData || !date) return true;
    const reqStart = slotDecimal * 60;
    const reqEnd = reqStart + 15; // 15 mins
    return computeAvailability(
      sheetData.bookings.slice(1),
      date,
      service.name,
      reqStart,
      reqEnd,
      service.sheetCapacity,
      editingBookingId
    ).isValid;
  };

  const isTimeRangeAvailable = (sDec: number, eDec: number) => {
    if (!sheetData || !date) return true;
    const reqStart = sDec * 60;
    const reqEnd = eDec * 60;
    return computeAvailability(
      sheetData.bookings.slice(1),
      date,
      service.name,
      reqStart,
      reqEnd,
      service.sheetCapacity,
      editingBookingId
    ).isValid;
  };

  const handleStartTimeChange = (newStart: string) => {
    setStartTime(newStart);
    if (!is6HourPass && !isFullDay) {
      const startDecimal = parseTime(newStart);
      const maxPossibleDuration = Math.max(1, 24 - startDecimal);

      let newDuration = duration;
      if (duration > maxPossibleDuration) {
        newDuration = maxPossibleDuration;
        setDuration(newDuration);
      }

      setEndTime(formatTime(startDecimal + newDuration));
    }
  };

  const handleEndTimeChange = (newEnd: string) => {
    setEndTime(newEnd);
    if (!is6HourPass && !isFullDay) {
      let diff = parseTime(newEnd) - parseTime(startTime);
      if (diff <= 0) diff += 24;

      const startDecimal = parseTime(startTime);
      const maxPossibleDuration = Math.max(1, 24 - startDecimal);

      let newDuration = Math.max(1, diff);
      if (newDuration > maxPossibleDuration) {
        newDuration = maxPossibleDuration;
        setEndTime(formatTime(startDecimal + newDuration));
      }

      setDuration(newDuration);
    }
  };

  const handleDurationChange = (newDuration: number) => {
    setDuration(newDuration);
    if (!is6HourPass && !isFullDay) {
      setEndTime(formatTime(parseTime(startTime) + newDuration));
    }
  };

  const handle6HourPassToggle = (checked: boolean) => {
    setIs6HourPass(checked);
    if (checked) {
      setIsFullDay(false);
      const startDecimal = parseTime(startTime);
      if (startDecimal > 18) {
        setStartTime("18:00");
        setEndTime("24:00");
      } else {
        setEndTime(formatTime(startDecimal + 6));
      }
      setDuration(6);
    } else {
      setDuration(2);
      setEndTime(formatTime(parseTime(startTime) + 2));
    }
  };

  const handleFullDayToggle = (checked: boolean) => {
    setIsFullDay(checked);
    if (checked) {
      setIs6HourPass(false);
      setStartTime("08:00");
      setEndTime("24:00");
      setDuration(16);
    } else {
      setStartTime("09:00");
      setEndTime("11:00");
      setDuration(2);
    }
  };

  useEffect(() => {
    if (service.id !== "shared-space" && service.id !== "girls-room") {
      if (is6HourPass || isFullDay) {
        setIs6HourPass(false);
        setIsFullDay(false);
        // We leave the time as is, or let the auto-select effect below handle conflicts
      }
    }
  }, [service.id, is6HourPass, isFullDay]);

  // Auto-select the earliest available time slot when date, service, or sheetData changes
  useEffect(() => {
    if (!sheetData || !date) return;
    if (is6HourPass || isFullDay) return; // Don't auto-adjust if a fixed pass is selected

    const currentStartDecimal = parseTime(startTime);
    const isCurrentValid = isSlotAvailable(currentStartDecimal);

    if (!isCurrentValid) {
      // Find the absolute earliest available time for the newly selected date/service
      const firstAvailable = timeOptions.slice(0, -4).find(t => isSlotAvailable(t.decimal));
      
      if (firstAvailable) {
        setStartTime(firstAvailable.value);
        const maxPossibleDuration = Math.max(1, 24 - firstAvailable.decimal);
        const newDuration = duration > maxPossibleDuration ? maxPossibleDuration : duration;
        setDuration(newDuration);
        setEndTime(formatTime(firstAvailable.decimal + newDuration));
      }
    }
  }, [date, selected, sheetData, startTime, duration, is6HourPass, isFullDay]);

  const resetForm = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setNotes("");
    setDate("");
    setStartTime("09:00");
    setEndTime("11:00");
    setDuration(2);
    setIs6HourPass(false);
    setIsFullDay(false);
    setSelected(defaultServices[0]!.id);
    setSubmitted(false);
  };

  const currentNewStart = parseTimeToMinutes(startTime);
  const currentNewEnd = parseTimeToMinutes(endTime);

  const { isValid: isTimeSlotValid, overlappingBookings } = computeAvailability(
    sheetData?.bookings.slice(1) ?? [],
    date,
    service.name,
    currentNewStart,
    currentNewEnd,
    service.sheetCapacity,
    editingBookingId
  );

  // Convert a 24-hour "HH:MM" string to a readable "h:MM AM/PM" string
  const to12Hour = (hhmm: string) => {
    const mins = parseTimeToMinutes(hhmm);
    if (mins >= 1440) return "12:00 AM";
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const period = h >= 12 ? "PM" : "AM";
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }
    setIsSubmitting(true);

    try {
      // First, submit booking to backend
      const url = editingBookingId ? `/api/booking/${editingBookingId}` : "/api/booking";
      const method = editingBookingId ? "PUT" : "POST";
      
      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.backendId || service.id,
          date,
          startTime, // Already in HH:MM format
          endTime,   // Already in HH:MM format
        })
      });

      if (!res.ok) {
        let errorMessage = "Failed to submit booking";
        try {
          const errorData = await res.json();
          errorMessage = errorData.message || errorMessage;
        } catch (parseError) {
          // Fallback if the server returned HTML (e.g., Vite SPA fallback or proxy error)
          errorMessage = `Server Error (${res.status}): Make sure the backend is running on port 8000.`;
        }
        throw new Error(errorMessage);
      }

      setSubmitted(true);

      // Refresh local state by calling fetchSheetData which now calls our backend
      const newData = await fetchSheetData();
      setSheetData(newData);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to submit booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div>
      <section className="relative overflow-hidden bg-pine text-primary-foreground">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-24 sm:pt-20">
          <p className="eyebrow text-leaf-soft">Booking</p>
          <h1 className="mt-3 max-w-2xl text-4xl leading-[1.05] sm:text-5xl">
            Tell us when you're coming.
          </h1>
          <p className="mt-4 max-w-lg text-primary-foreground/80">
            Three short steps. We'll confirm by phone or email and have the space ready
            before you arrive.
          </p>
          <WaveRule className="mt-6 text-leaf" />
        </div>
        <Wave fill="var(--cream)" variant={3} className="-mb-px" />
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex justify-center gap-4 border-b border-border pb-4 mb-10">
          <button
            type="button"
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === "book" ? "border-b-2 border-pine text-pine" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => { setActiveTab("book"); setEditingBookingId(null); setSubmitted(false); }}
          >
            {editingBookingId ? "Edit Booking" : "Book a Space"}
          </button>
          <button
            type="button"
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === "upcoming" ? "border-b-2 border-pine text-pine" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => { setActiveTab("upcoming"); setSubmitted(false); }}
          >
            My Bookings
          </button>
        </div>

        {activeTab === "upcoming" ? (
          <div className="space-y-6 max-w-4xl mx-auto">
            {isLoadingBookings ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-pine mb-4" />
                <p>Loading your bookings...</p>
              </div>
            ) : myBookings.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground border border-dashed rounded-3xl">
                <CalendarDays className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>You have no upcoming bookings.</p>
                <CtaButton className="mt-6" variant="outline" onClick={() => setActiveTab("book")}>Book a Space</CtaButton>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {myBookings.map((b: any) => (
                  <div key={b.id} className="p-6 rounded-3xl border border-border bg-card shadow-sm flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{b.desk?.service?.name || "Service"}</h3>
                        <p className="text-sm text-muted-foreground">Desk {b.desk?.deskNumber}</p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-pine/10 px-2.5 py-0.5 text-xs font-semibold text-pine">
                        {b.status}
                      </span>
                    </div>
                    <div className="space-y-2 text-sm mb-6 flex-1">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-muted-foreground" />
                        <span>{b.date}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{to12Hour(b.startTime)} - {to12Hour(b.endTime)}</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleEditBooking(b)}
                        className="flex-1 py-2 px-4 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleCancelBooking(b.id)}
                        className="flex-1 py-2 px-4 rounded-xl bg-red-100/50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
            <p>Loading available times and services...</p>
          </div>
        ) : submitted ? (
          <div className="mx-auto max-w-lg rounded-[2rem] border-2 border-pine bg-card p-10 text-center shadow-xl shadow-pine/10">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-pine text-white">
              <Check className="h-8 w-8" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-foreground">Booking Confirmed</h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Your booking request is confirmed. Thank you for choosing Saay!
            </p>
            <CtaButton className="mt-8 w-full" variant="solid" onClick={resetForm}>
              Done
            </CtaButton>
          </div>
        ) : (
          <form
            className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]"
            onSubmit={handleSubmit}
          >
            <div className="space-y-10">
              <fieldset>
                <legend className="eyebrow text-muted-foreground">
                  Step 1 — Choose your space
                </legend>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {dynamicServices.map((s) => {
                    const active = s.id === selected;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => setSelected(s.id)}
                        className={`flex gap-3 rounded-3xl border p-3 text-left transition-all duration-300 ${active
                          ? "border-primary bg-card shadow-[0_14px_30px_-24px_var(--pine-deep)]"
                          : "border-border bg-card/50 hover:border-primary/40"
                          }`}
                      >
                        <div
                          className="h-16 w-16 shrink-0 bg-cover bg-center rounded-[0.85rem] overflow-hidden shadow-sm"
                          style={{ backgroundImage: `url('${s.photo.src}')` }}
                          role="img"
                          aria-label={s.photo.alt}
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">
                            {s.name}
                          </span>
                          <span className="mt-1 block text-xs text-muted-foreground">
                            {s.sheetCapacity > 1 ? `Up to ${s.sheetCapacity} people` : 'Single seat'} · {s.priceNote}
                            {s.id === "meeting-15" && (
                              <span className="ml-2 inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                                Screen Included
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="eyebrow text-muted-foreground">
                  Step 2 — When
                </legend>
                {(service.id === "shared-space" || service.id === "girls-room") && (
                  <div className="mt-4 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/50 p-4 flex-1">
                      <input
                        type="checkbox"
                        id="6hourPass"
                        checked={is6HourPass}
                        onChange={(e) => handle6HourPassToggle(e.target.checked)}
                        className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                      />
                      <label htmlFor="6hourPass" className="text-sm font-medium text-foreground">
                        6 Hour Pass <span className="text-muted-foreground ml-1">— {service.rate6h} LE</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/50 p-4 flex-1">
                      <input
                        type="checkbox"
                        id="fullDay"
                        checked={isFullDay}
                        onChange={(e) => handleFullDayToggle(e.target.checked)}
                        className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                      />
                      <label htmlFor="fullDay" className="text-sm font-medium text-foreground">
                        Full Day Pass <span className="text-muted-foreground ml-1">— {service.fullDayRate} LE</span>
                      </label>
                    </div>
                  </div>
                )}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Date" icon={<CalendarDays className="h-4 w-4" />}>
                    <input
                      type="date"
                      required
                      className={inputClass}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </Field>
                  <Field label="Duration">
                    <select
                      className={inputClass}
                      value={duration}
                      onChange={(e) => handleDurationChange(Number(e.target.value))}
                      disabled={is6HourPass || isFullDay}
                    >
                      {(() => {
                        const startDecimal = parseTime(startTime);
                        let maxDuration = Math.max(1, 24 - startDecimal);
                        if (is6HourPass || isFullDay) {
                          maxDuration = Math.max(maxDuration, duration);
                        }
                        const options = [];
                        for (let i = 1; i <= maxDuration; i += 0.25) {
                          const h = Math.floor(i);
                          const m = Math.round((i - h) * 60);
                          const hStr = h > 0 ? `${h} Hour${h > 1 ? "s" : ""}` : "";
                          const mStr = m > 0 ? `${m} Min${m > 1 ? "s" : ""}` : "";
                          options.push(<option key={i} value={i}>{`${hStr} ${mStr}`.trim()}</option>);
                        }
                        return options;
                      })()}
                    </select>
                  </Field>
                  <Field label="Start time" icon={<Clock className="h-4 w-4" />}>
                    <select
                      className={inputClass}
                      value={startTime}
                      onChange={(e) => handleStartTimeChange(e.target.value)}
                      disabled={is6HourPass || isFullDay}
                    >
                      {timeOptions.slice(0, -4).map((t) => {
                        const available = isSlotAvailable(t.decimal);
                        return (
                          <option
                            key={t.value}
                            value={t.value}
                            disabled={!available}
                          >
                            {t.label} {available ? "" : "(Fully Booked)"}
                          </option>
                        );
                      })}
                    </select>
                  </Field>
                  <Field label="End time" icon={<Clock className="h-4 w-4" />}>
                    <select
                      className={inputClass}
                      value={endTime}
                      onChange={(e) => handleEndTimeChange(e.target.value)}
                      disabled={is6HourPass || isFullDay}
                    >
                      {timeOptions.map((t) => {
                        const startDec = parseTime(startTime);
                        if (t.decimal <= startDec) return null;

                        // Check that all 15-min intervals from start to this end time are available
                        const available = isTimeRangeAvailable(startDec, t.decimal);

                        return (
                          <option
                            key={t.value}
                            value={t.value}
                            disabled={!available}
                          >
                            {t.label} {available ? "" : "(Fully Booked)"}
                          </option>
                        );
                      })}
                    </select>
                  </Field>
                  {service.hasPeopleCount && (
                    <Field label="People" icon={<Users className="h-4 w-4" />}>
                      {service.id === "meeting-8" ? (
                        <input
                          type="number"
                          min={1}
                          max={8}
                          defaultValue={2}
                          className={inputClass}
                        />
                      ) : service.id === "meeting-15" ? (
                        <input
                          type="number"
                          value={15}
                          readOnly
                          className={`${inputClass} !bg-transparent !border-transparent !text-muted-foreground cursor-default pointer-events-none px-0 -ml-3`}
                        />
                      ) : service.id === "meeting-25" ? (
                        <select
                          className={inputClass}
                          value={meeting25Capacity}
                          onChange={(e) => setMeeting25Capacity(Number(e.target.value) as 20 | 25)}
                        >
                          <option value={20}>20 People</option>
                          <option value={25}>25 People</option>
                        </select>
                      ) : (
                        <input type="number" min={1} defaultValue={2} className={inputClass} />
                      )}
                    </Field>
                  )}
                </div>
              </fieldset>

              <fieldset>
                <legend className="eyebrow text-muted-foreground">
                  Step 3 — About you
                </legend>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field label="Full name">
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      className={inputClass}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </Field>
                  <Field label="Phone">
                    <input
                      type="tel"
                      required
                      placeholder="Your number"
                      className={inputClass}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Email">
                      <input
                        type="email"
                        required
                        placeholder="you@email.com"
                        className={inputClass}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label="Anything we should know? (optional)">
                      <textarea
                        rows={3}
                        className={inputClass}
                        placeholder="Setup, screen, extra chairs…"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              </fieldset>
            </div>

            <aside className="lg:sticky lg:top-24 lg:h-fit">
              <div className="overflow-hidden rounded-[2rem] border border-border bg-card">
                <div className="overflow-hidden aspect-video w-full border-b border-border/50">
                  <img
                    src={service.photo.src}
                    alt={service.photo.alt}
                    data-noimageoptimize="true"
                    data-no-optimization="true"
                    decoding="sync"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h2 className="text-xl">{service.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                  <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
                    {service.id === "meeting-25" && (
                      <div className="flex flex-col gap-2 mb-4 pb-4 border-b border-border/50">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Amenities</span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center rounded bg-primary/10 px-2 py-1 text-xs font-medium text-primary">Projector</span>
                          <span className="inline-flex items-center rounded bg-primary/10 px-2 py-1 text-xs font-medium text-primary">White board</span>
                          <span className="text-[10px] text-muted-foreground/50 ml-1">AC</span>
                        </div>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Capacity</dt>
                      <dd>{service.sheetCapacity > 1 ? `Up to ${service.sheetCapacity}` : 'Single seat'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Booking</dt>
                      <dd>{service.priceNote}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Total Rate</dt>
                      <dd className="font-medium text-foreground">{currentPrice}</dd>
                    </div>
                  </dl>
                  {isTimeSlotValid ? (
                    <CtaButton 
                      type="button" 
                      onClick={handleSubmit}
                      variant="solid" 
                      className="mt-6 w-full" 
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        "Confirm booking request"
                      )}
                    </CtaButton>
                  ) : (
                    <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                      <p className="text-base font-medium text-red-600">
                        This room is booked for the selected time.
                      </p>
                    </div>
                  )}
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    No payment now — we confirm first.
                  </p>
                </div>
              </div>
            </aside>
          </form>
        )}
      </section>
    </div>
  );
}

const inputClass =
  "w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary";

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}
