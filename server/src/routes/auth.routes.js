
import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/auth.controller.js";

//middleware auth
import { authenticateUser } from "../middleware/auth.middleware.js";

//middleware role
import { authorizeRoles } from "../middleware/role.middleware.js";



const router = express.Router();

// Register a new user
router.post("/register", registerUser);


// Login
router.post("/login", loginUser);


// middleware 
router.get("/me", authenticateUser, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: req.user,
  });
});


router.get(
  "/organizer-test",
  authenticateUser,
  authorizeRoles("ORGANIZER", "ADMIN"),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "You have organizer access",
    });
  }
);

export default router;
