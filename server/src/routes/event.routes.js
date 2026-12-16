import express from "express";


// Import authentication and role-checking middleware.
import { authenticateUser } from "../middleware/auth.middleware.js";

import { authorizeRoles } from "../middleware/role.middleware.js";


// Import event controllers.
import {
  createEvent,
  getAllEvents,
  publishEvent,
  getEventById,
  getEventSeats,
} from "../controllers/event.controller.js";



const router = express.Router();



// Only logged-in organizers and admins can create events.
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ORGANIZER", "ADMIN"),
  createEvent 
);





// Get all published events.
router.get("/", getAllEvents);

// Get one published event by ID.
router.get("/:id", getEventById);

// Publish an event.
router.patch(
  "/:id/publish",
  authenticateUser,
  authorizeRoles("ORGANIZER", "ADMIN"),
  publishEvent
);

// Get all seats for a particular event.
router.get("/:id/seats", getEventSeats);



export default router;