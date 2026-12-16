
// Import Prisma to communicate with PostgreSQL.
import { prisma } from "../config/database.js";




// Create a new event.
// Create a new event and generate its seats.
export const createEvent = async (req, res) => {
  try {
    // Get event details from the frontend.
   
    // Get event details and requested seat capacity.
    const { title, description, venue, startsAt, endsAt, totalSeats } = req.body;

    // Check required fields.
    if (!title || !venue || !startsAt) {
      return res.status(400).json({
        success: false,
        message: "Title, venue and start date are required",
      });
    }

    // Validate the requested number of seats.
  if (
    !Number.isInteger(totalSeats) ||
    totalSeats <= 0 ||
    totalSeats > 10000
  ) {
  return res.status(400).json({
    success: false,
    message: "Total seats must be between 1 and 10000",
    });
  }

    // Convert date strings into JavaScript Date objects.
    const startDate = new Date(startsAt);
    const endDate = endsAt ? new Date(endsAt) : null;

    // Validate event dates.
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid event start date",
      });
    }

    if (endsAt && Number.isNaN(endDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid event end date",
      });
    }

    if (endDate && endDate <= startDate) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    // Create event and seats in one database transaction.
    const event = await prisma.$transaction(async (tx) => {

      // First, create the event.
      const newEvent = await tx.event.create({
        data: {
          title,
          description,
          venue,
          startsAt: startDate,
          endsAt: endDate,
          organizerId: req.user.userId,
          status: "DRAFT",
        },
      });

      // Prepare 100 seats: A1-A10, B1-B10, ... J1-J10.
      // Prepare the requested number of seats.
      const seats = [];

      for (let i = 0; i < totalSeats; i++) {
        // Generate row labels: A, B, C, etc.
       const rowLabel = String.fromCharCode(
           65 + Math.floor(i / 10)
         );

        // Generate seat numbers from 1 to 10.
        const seatNumber = (i % 10) + 1;

        seats.push({
           label: `${rowLabel}${seatNumber}`,
           pricePaise: 20000,
           eventId: newEvent.id,
        });
      }


      // Insert all 100 seats into PostgreSQL.
      await tx.seat.createMany({
        data: seats,
      });

      // Return the event along with its generated seats.
      return tx.event.findUnique({
        where: { id: newEvent.id },
        include: { seats: true },
      });
    });

    // Return the created event.
    return res.status(201).json({
      success: true,
      message: "Event and 100 seats created successfully",
      event,
    });

  } catch (error) {
    console.error("Create event error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};








// Get all published events.
export const getAllEvents = async (req, res) => {
  try {
    // Fetch published events from PostgreSQL.
    const events = await prisma.event.findMany({
      where: {
        status: "PUBLISHED",
      },

      // Show the earliest events first.
      orderBy: {
        startsAt: "asc",
      },
    });

    // Return the events.
    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get events error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};









// Publish an existing event.
export const publishEvent = async (req, res) => {
  try {
    // Get event ID from the URL.
    const eventId = Number(req.params.id);

    // Validate event ID.
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    // Check whether the event exists.
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Organizers can publish only their own events.
    // Admins can publish any event.
    if (
      req.user.role !== "ADMIN" &&
      event.organizerId !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot publish another organizer's event",
      });
    }

    // Update the event status.
    const updatedEvent = await prisma.event.update({
      where: { id: eventId },
      data: { status: "PUBLISHED" },
    });

    // Return the published event.
    return res.status(200).json({
      success: true,
      message: "Event published successfully",
      event: updatedEvent,
    });

  } catch (error) {
    console.error("Publish event error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};










// Get details of a single published event.
export const getEventById = async (req, res) => {
  try {
    // Get event ID from the URL.
    const eventId = Number(req.params.id);

    // Validate event ID.
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    // Find the event in PostgreSQL.
    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        status: "PUBLISHED",
      },

      // Also fetch the seats belonging to this event.
      include: {
        seats: true,
      },
    });

    // Check whether the event exists and is published.
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Return event details.
    return res.status(200).json({
      success: true,
      event,
    });

  } catch (error) {
    console.error("Get event by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};








// Get all seats belonging to a published event.
export const getEventSeats = async (req, res) => {
  try {
    // Get event ID from the URL.
    const eventId = Number(req.params.id);

    // Validate event ID.
    if (!Number.isInteger(eventId) || eventId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
    }

    // Check whether the event exists and is published.
    const event = await prisma.event.findFirst({
      where: {
        id: eventId,
        status: "PUBLISHED",
      },
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found",
      });
    }

    // Fetch all seats for this event.
    const seats = await prisma.seat.findMany({
      where: {
        eventId: eventId,
      },
      orderBy: {
        id: "asc",
      },
    });

    // Return the seat information.
    return res.status(200).json({
      success: true,
      eventId: eventId,
      totalSeats: seats.length,
      seats,
    });

  } catch (error) {
    console.error("Get event seats error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
