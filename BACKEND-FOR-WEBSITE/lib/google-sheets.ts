export interface SheetData {
  settings: string[][];
  bookings: string[][];
}

export interface BookingPayload {
  customerName: string;
  customerEmail: string;
  serviceName: string;
  startDate: string;
  startTime: string;
  endTime: string;
  totalPrice: string;
  subDesk: string;
}

export async function fetchSheetData(): Promise<SheetData> {
  const [servicesRes, bookingsRes] = await Promise.all([
    fetch("/api/services"),
    fetch("/api/booking"),
  ]);

  if (!servicesRes.ok || !bookingsRes.ok) {
    throw new Error("Failed to fetch data from backend");
  }

  const services = await servicesRes.json();
  const bookingsData = await bookingsRes.json();

  // Reconstruct the "settings" array format that booking.tsx expects
  const settings: string[][] = [
    ["Name", "Capacity", "Hourly Rate", "Rate 3H", "Rate 6H", "Full Day Rate", "ID"],
  ];
  for (const s of services) {
    settings.push([
      s.name,
      String(s.sheetCapacity),
      String(s.hourlyRate),
      String(s.rate3h),
      String(s.rate6h),
      String(s.fullDayRate),
      s.id,
    ]);
  }

  // Reconstruct the "bookings" array format that booking.tsx expects
  const bookings: string[][] = [
    [
      "Timestamp",
      "Name",
      "Email",
      "Service",
      "Date",
      "Start Time",
      "End Time",
      "Price",
      "Sub Desk",
      "ID",
    ],
  ];
  for (const b of bookingsData) {
    bookings.push([
      b.createdAt || new Date().toISOString(),
      b.user?.name || "Unknown",
      b.user?.email || "Unknown",
      b.desk?.service?.name || "Unknown",
      b.date,
      b.startTime,
      b.endTime,
      `${b.price} LE`,
      `Desk ${b.desk?.deskNumber}`,
      b.id,
    ]);
  }

  return { settings, bookings };
}

export async function submitBooking(payload: BookingPayload): Promise<void> {
  // We no longer need this because we updated booking.tsx's handleSubmit 
  // to fetch('/api/booking') directly. But we leave it here to satisfy imports.
  throw new Error("Deprecated: Use direct backend fetch instead.");
}
