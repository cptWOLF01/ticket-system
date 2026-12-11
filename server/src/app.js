
import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./routes/auth.routes.js";

const app = express();

// Security middleware
app.use(helmet());

// Allow frontend requests
app.use(cors());

// Parse incoming JSON
app.use(express.json());



// Authentication routes
app.use("/api/auth", authRoutes);





// Basic health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BookMyShow API is running",
  });
});

export default app;
