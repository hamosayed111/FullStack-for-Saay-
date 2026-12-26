import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Check, Clock, Users, CalendarDays, Loader2, AlertCircle, Phone, Mail, User } from "lucide-react";
import { services as defaultServices, Service } from "@/content/saay";
import { CtaButton } from "@/components/saay/Cta";
import { Wave, WaveRule } from "@/components/saay/Wave";
import { useAuth } from "@/contexts/AuthContext";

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

// ── Booking API Types ────────────────────────────────────────────────────────
interface BookingPayload {
  serviceId: string;
  date: string;           // YYYY-MM-DD
  startTime: string;      // HH:MM
  endTime: string;        // HH:MM
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes?: string;
  peopleCount?: number;   // for meeting rooms
}

interface AvailabilityResponse {
  available: boolean;
  bookedSlots: Array<{ startTime: string; endTime: string }>;
}

interface BookingResponse {
  success: boolean;
  bookingId?: string;
  message?: string;
}

// ── Availability Check ──────────────────────────────────────────────────────
async function checkAvailability(serviceId: string, date: string): Promise<AvailabilityResponse> {
  const res = await fetch(`/api/availability?serviceId=${serviceId}&date=${date}`);
  if (!res.ok) {
    return { available: true, bookedSlots: [] }; // Fail open for UX
  }
  return res.json();
}

// ── Submit Booking ──────────────────────────────────────────────────────────
async function submitBookingApi(payload: BookingPayload): Promise<BookingResponse> {
  const res = await fetch("/api/booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

// ── Pricing helpers ─────────────────────────────────────────────────────────
function computePrice(service: Service, startMin: number, endMin: number, peopleCount = 1): string {
  const durationHours = (endMin - startMin) / 60;
  if (durationHours <= 0) return "Select time";
  
  // Parse price from saay.ts (format: "XXX LE/hour" or similar)
  const priceMatch = service.price.match(/(\d+(?:\.\d+)?)\s*LE/i);
  const hourlyRate = priceMatch ? parseFloat(priceMatch[1]) : 0;
  
  if (hourlyRate > 0) {
    const total = hourlyRate * durationHours * (service.hasPeopleCount ? peopleCount : 1);
    return `${total.toLocaleString()} LE`;
  }
  
  // Fallback to priceNote
  return service.priceNote || "Contact for pricing";
}

function BookingPage() {
  const { user } = useAuth();
  const search = useSearch({ strict: false });
  
  // ── Service selection ───────────────────────────────────────────────────
  const [selectedServiceId, setSelectedServiceId] = useState(
    search.service || defaultServices[0].id
  );
  const service = defaultServices.find(s => s.id === selectedServiceId) || defaultServices[0];
  
  useEffect(() => {
    if (search.service) setSelectedServiceId(search.service);
  }, [search.service]);

  // ── Form state ──────────────────────────────────────────────────────────
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [peopleCount, setPeopleCount] = useState(1);
  const [notes, setNotes] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availability, setAvailability] = useState<AvailabilityResponse>({ available: true, bookedSlots: [] });
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  // ── Derived state ────────────────────────────────────────────────────────
  const startMin = parseTimeToMinutes(startTime);
  const endMin = parseTimeToMinutes(endTime);
  const durationHours = (endMin - startMin) / 60;
  const isTimeValid = endMin > startMin && startMin >= 8 * 60 && endMin <= 24 * 60;
  
  const currentPrice = computePrice(service, startMin, endMin, peopleCount);
  
  // Check if selected time slot conflicts with booked slots
  const isTimeSlotBooked = availability.bookedSlots.some(slot => {
    const slotStart = parseTimeToMinutes(slot.startTime);
    const slotEnd = parseTimeToMinutes(slot.endTime);
    return startMin < slotEnd && endMin > slotStart;
  });
  
  const isTimeSlotValid = isTimeValid && availability.available && !isTimeSlotBooked;

  // ── Availability check effect ───────────────────────────────────────────
  useEffect(() => {
    if (!date || !service.id) return;
    
    const check = async () => {
      setIsCheckingAvailability(true);
      const result = await checkAvailability(service.id, date);
      setAvailability(result);
      setIsCheckingAvailability(false);
    };
    
    const debounce = setTimeout(check, 300);
    return () => clearTimeout(debounce);
  }, [date, service.id]);

  // ── Form handlers ───────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isTimeSlotValid) return;
    if (!customerName || !customerEmail || !customerPhone) return;
    
    setIsSubmitting(true);
    setSubmitStatus("idle");
    
    const payload: BookingPayload = {
      serviceId: service.id,
      date,
      startTime,
      endTime,
      customerName,
      customerEmail,
      customerPhone,
      notes: notes || undefined,
      peopleCount: service.hasPeopleCount ? peopleCount : undefined,
    };
    
    const result = await submitBookingApi(payload);
    
    if (result.success) {
      setSubmitStatus("success");
      setSubmitMessage("Booking request sent — front desk will confirm via phone or email.");
      // Reset form
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setPeopleCount(1);
      setNotes("");
      setStartTime("09:00");
      setEndTime("11:00");
    } else {
      setSubmitStatus("error");
      setSubmitMessage(result.message || "Failed to submit booking. Please try again.");
    }
    
    setIsSubmitting(false);
  };

  // ── Service picker ──────────────────────────────────────────────────────
  const handleServiceChange = (id: string) => {
    setSelectedServiceId(id);
    // Reset time when service changes
    setStartTime("09:00");
    setEndTime("11:00");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 wave-field" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <Wave className="mb-8" />
          <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Book Your Space
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            Choose a room, pick a time, and we'll keep it ready for you.
            Pay cash or Instapay at the front desk when you arrive.
          </p>
        </div>
        <WaveRule />
      </section>

      {/* Booking Form */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            {/* Service Selector */}
            <fieldset className="rounded-2xl border border-border bg-card p-6">
              <legend className="mb-4 text-sm font-medium text-foreground">
                What are you booking?
              </legend>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {defaultServices.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleServiceChange(s.id)}
                    className={`relative rounded-xl border-2 p-4 transition-all text-left ${
                      selectedServiceId === s.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        {s.id.includes("meeting") ? (
                          <Users className="h-6 w-6 text-primary" />
                        ) : (
                          <Clock className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-medium text-foreground truncate">{s.name}</h3>
                        <p className="mt-1 text-sm text-muted-foreground truncate">{s.capacity}</p>
                      </div>
                    </div>
                    {selectedServiceId === s.id && (
                      <Check className="absolute right-3 top-3 h-5 w-5 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Date & Time */}
            <fieldset className="rounded-2xl border border-border bg-card p-6">
              <legend className="mb-4 text-sm font-medium text-foreground">
                When do you need it?
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Date" icon={<CalendarDays className="h-4 w-4" />}>
                    <input
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      className={inputClass}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Start Time" icon={<Clock className="h-4 w-4" />}>
                    <select
                      className={inputClass}
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                    >
                      {timeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div>
                  <Field label="End Time" icon={<Clock className="h-4 w-4" />}>
                    <select
                      className={inputClass}
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                    >
                      {timeOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              {/* Availability indicator */}
              <div className="mt-4 flex items-center gap-3 text-sm">
                {isCheckingAvailability && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                {!isCheckingAvailability && isTimeSlotValid && (
                  <>
                    <Check className="h-4 w-4 text-green-600" />
                    <span className="text-green-600">Available for the selected time</span>
                  </>
                )}
                {!isCheckingAvailability && isTimeValid && isTimeSlotBooked && (
                  <>
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="text-red-600">This time slot is already booked</span>
                  </>
                )}
                {!isCheckingAvailability && !isTimeValid && (
                  <span className="text-muted-foreground">Select a valid time range</span>
                )}
              </div>
            </fieldset>

            {/* People count for meeting rooms */}
            {service.hasPeopleCount && (
              <fieldset className="rounded-2xl border border-border bg-card p-6">
                <legend className="mb-4 text-sm font-medium text-foreground">
                  Number of people
                </legend>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setPeopleCount(Math.max(1, peopleCount - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground hover:bg-accent"
                  >
                    <span className="text-xl">−</span>
                  </button>
                  <span className="text-2xl font-medium tabular-nums w-12 text-center">{peopleCount}</span>
                  <button
                    type="button"
                    onClick={() => setPeopleCount(peopleCount + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-foreground hover:bg-accent"
                  >
                    <span className="text-xl">+</span>
                  </button>
                  <span className="text-sm text-muted-foreground ml-2">Up to {service.capacity}</span>
                </div>
              </fieldset>
            )}

            {/* Contact Details */}
            <fieldset className="rounded-2xl border border-border bg-card p-6">
              <legend className="mb-4 text-sm font-medium text-foreground">
                Your details
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="Full Name" icon={<User className="h-4 w-4" />}>
                    <input
                      type="text"
                      className={inputClass}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      required
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Email" icon={<Mail className="h-4 w-4" />}>
                    <input
                      type="email"
                      className={inputClass}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </Field>
                </div>
                <div>
                  <Field label="Phone" icon={<Phone className="h-4 w-4" />}>
                    <input
                      type="tel"
                      className={inputClass}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="01X XXXX XXXX"
                      required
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

            {/* Submit / Status */}
            <div className="rounded-2xl border border-border bg-card p-6">
              {submitStatus === "success" ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <Check className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Request Sent</h3>
                  <p className="text-muted-foreground">{submitMessage}</p>
                  <p className="text-sm text-muted-foreground">
                    We'll reach out to <span className="font-medium">{customerEmail || customerPhone}</span> to confirm.
                  </p>
                </div>
              ) : submitStatus === "error" ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                    <AlertCircle className="h-8 w-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Something went wrong</h3>
                  <p className="text-muted-foreground">{submitMessage}</p>
                  <CtaButton
                    type="button"
                    onClick={() => setSubmitStatus("idle")}
                    variant="outline"
                    className="mt-2"
                  >
                    Try again
                  </CtaButton>
                </div>
              ) : (
                <>
                  {isTimeSlotValid ? (
                    <CtaButton 
                      type="submit" 
                      variant="solid" 
                      className="w-full" 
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
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center">
                      <p className="text-base font-medium text-red-600">
                        {isTimeValid 
                          ? "This room is booked for the selected time."
                          : "Please select a valid time range."}
                      </p>
                    </div>
                  )}
                  <p className="mt-3 text-center text-xs text-muted-foreground">
                    Payment is collected at the front desk: cash or Instapay.
                  </p>
                </>
              )}
            </div>
          </form>

          {/* Sidebar - Service Details & Price */}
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
                    <dd>{service.capacity}</dd>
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
              </div>
            </div>
          </aside>
        </div>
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
