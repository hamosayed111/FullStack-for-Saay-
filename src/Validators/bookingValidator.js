import { z } from "zod";

const bookingSchema = z
  .object({
    date: z.string().min(1, "Date is required"), // Expected format: YYYY-MM-DD
    startTime: z.string().min(1, "Start time is required"), // Expected format: HH:MM
    endTime: z.string().min(1, "End time is required"),
    serviceId: z.string().min(1, "Service ID is required"),
  })
  // 1. Cross-field validation: End time must be after start time
  .refine(
    (data) => {
      // In JS, "09:00" < "14:00" evaluates perfectly as a string comparison
      return data.startTime < data.endTime;
    },
    {
      message: "End time must be after start time",
      path: ["endTime"], // Points the error directly to the endTime field
    }
  )
  // 2. Date validation: Cannot book in the past
  .refine(
    (data) => {
      const now = new Date();
      // Combine date and startTime to create a precise JS Date object
      const bookingDateTime = new Date(`${data.date}T${data.startTime}:00`);
      
      // Ensure the requested booking slot hasn't already passed
      return bookingDateTime >= now;
    },
    {
      message: "Cannot book a past date or time",
      path: ["date"],
    }
  );

export { bookingSchema };