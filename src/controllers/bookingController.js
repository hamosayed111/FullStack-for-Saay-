import { prisma } from "../config/db.js";
import { calculateHours } from "../utils/timeUtils.js";

export const createBooking = async (req, res) => {
  try {
    // 1. Destructure incoming request body and user context
    const { date, startTime, endTime, serviceId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User not authenticated",
      });
    }

    // 2. Verify service exists
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    // 3. Verify user exists and is not soft-deleted
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || user.deletedAt) {
      return res.status(404).json({
        success: false,
        message: "User not found or account is deactivated",
      });
    }

    // 4. Retrieve all physical desks assigned to this service
    const serviceDesks = await prisma.desk.findMany({
      where: { serviceId: service.id },
      orderBy: { deskNumber: "asc" },
    });

    if (serviceDesks.length === 0) {
      return res.status(400).json({ success: false, message: "No desks configured for this service" });
    }

    // 5. Query for overlapping active bookings during the requested window
    const overlappingBookings = await prisma.booking.findMany({
      where: {
        desk: { serviceId: service.id },
        date,
        status: "confirmed",
        startTime: { lt: endTime },
        endTime: { gt: startTime },
      },
      select: {
        deskId: true,
      },
    });

    // 6. Identify occupied desk IDs and filter for available desks
    const occupiedDeskIds = new Set(overlappingBookings.map((b) => b.deskId));
    const availableDesks = serviceDesks.filter(
      (desk) => !occupiedDeskIds.has(desk.id)
    );

    // 7. Enforce capacity check
    if (availableDesks.length === 0) {
      return res.status(409).json({ success: false, message: "All desks are fully booked for the selected time slot" });
    }

    // 8. Auto-allocate the first available desk (lowest desk number)
    const assignedDesk = availableDesks[0];

    // 9. Calculate price based on exact packages or fallback to base hourly rate
    const elapsedHours = calculateHours(startTime, endTime);
    let bookingPrice = 0;
    const pricing = service.pricingPackages || {};

    if (elapsedHours >= 8 && pricing["8"]) {
      bookingPrice = pricing["8"]; // Full day rate
    } else if (elapsedHours === 6 && pricing["6"]) {
      bookingPrice = pricing["6"];
    } else if (elapsedHours === 3 && pricing["3"]) {
      bookingPrice = pricing["3"];
    } else {
      // Regular per-hour calculation for any other duration
      bookingPrice = service.price * elapsedHours;
    }

    // 10. Persist the booking record
    const newBooking = await prisma.booking.create({
      data: {
        date,
        startTime,
        endTime,
        price: bookingPrice,
        status: "confirmed",
        userId: user.id,
        deskId: assignedDesk.id,
      },
      include: {
        desk: {
          select: {
            deskNumber: true,
            service: {
              select: {
                name: true
              }
            }
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Booking confirmed successfully",
      booking: newBooking,
    });
  } catch (error) {
    console.error("Booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { status: "confirmed" },
      include: {
        user: { select: { name: true, email: true } },
        desk: {
          select: {
            deskNumber: true,
            service: { select: { name: true } },
          },
        },
      },
    });
    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};


// the function that gets the upcoming bookings of the current logged in user so we need to see the time now and differ the bookings date from it it must be an upcoming booking 
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user?.id;
    const bookings = await prisma.booking.findMany({
      where: {
        userId: userId,
        status: "confirmed",
        date: { gte: new Date().toISOString().split('T')[0] }
      },
      orderBy: {
        date: "desc",
      },
      include: {
        desk: {
          select: {
            deskNumber: true,
            service: { select: { name: true } },
          },
        },
      },
    });
    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
// UPDATING A BOOKING IN THE MYBOOKING ENDPOINT, you can edit the service that you choosed and it must be availavble 
export const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, startTime, endTime, serviceId } = req.body;
    const userId = req.user?.id;
    const booking = await prisma.booking.findUnique({
      where: { id, userId },
    });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    // check service availabitlity and price
    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: {
        _count: {
          select: {
            desks: true
          }
        }
      }
    });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    // Calculate the number of available desks
    const totalDesks = service._count.desks;
    if (totalDesks === 0) {
      return res.status(400).json({ message: 'No desks available for this service' });
    }
    // Retrieve all physical desks assigned to this service
    const serviceDesks = await prisma.desk.findMany({
      where: { serviceId: service.id },
      orderBy: { deskNumber: "asc" },
    });

    if (serviceDesks.length === 0) {
      return res.status(400).json({ message: "No desks configured for this service" });
    }

    // check for overlapping bookings, ignoring the current booking being edited
    const overlappingBookings = await prisma.booking.findMany({
      where: {
        desk: { serviceId: service.id },
        date,
        status: "confirmed",
        startTime: { lt: endTime },
        endTime: { gt: startTime },
        id: { not: id }
      },
      select: {
        deskId: true,
      },
    });

    // Identify occupied desk IDs and filter for available desks
    const occupiedDeskIds = new Set(overlappingBookings.map((b) => b.deskId));
    const availableDesks = serviceDesks.filter(
      (desk) => !occupiedDeskIds.has(desk.id)
    );

    if (availableDesks.length === 0) {
      return res.status(400).json({ message: 'All desks are fully booked for the selected time slot' });
    }
    
    const selectedDesk = availableDesks[0];

    // Calculate the price based on the exact packages or fallback to base hourly rate
    const elapsedHours = calculateHours(startTime, endTime);
    let bookingPrice = 0;
    const pricing = service.pricingPackages || {};

    if (elapsedHours >= 8 && pricing["8"]) {
      bookingPrice = pricing["8"]; // Full day rate
    } else if (elapsedHours === 6 && pricing["6"]) {
      bookingPrice = pricing["6"];
    } else if (elapsedHours === 3 && pricing["3"]) {
      bookingPrice = pricing["3"];
    } else {
      // Regular per-hour calculation for any other duration
      bookingPrice = service.price * elapsedHours;
    }
    
    // update the booking with the new time and selected desk
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: { date, startTime, endTime, price: bookingPrice, deskId: selectedDesk.id },
      include: {
        desk: {
          select: {
            deskNumber: true,
            service: { select: { name: true } },
          },
        },
      },
    });
    return res.status(200).json(updatedBooking);
  } catch (error) {
    console.error("Error updating booking:", error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// delete the booking totaly from the DB so if anyone lese tried to book it confirm with him 

export const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const booking = await prisma.booking.findUnique({
      where: { id, userId },
    });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    await prisma.booking.delete({
      where: { id },
    });
    return res.status(200).json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error("Error deleting booking:", error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};
