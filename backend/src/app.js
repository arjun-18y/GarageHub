import cors from "cors";
import express from "express";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import vehicleRoutes from "./routes/vehicleRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";

export const createApp = (io) => {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan("dev"));

  // Expose socket server to route handlers for real-time notifications.
  app.use((req, _res, next) => {
    req.io = io;
    next();
  });

  app.get("/health", (_req, res) => {
    res.json({ success: true, message: "GarageHub API is running" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/vehicles", vehicleRoutes);
  app.use("/api/jobs", jobRoutes);
  app.use("/api/inventory", inventoryRoutes);
  app.use("/api/billing", billingRoutes);
  app.use("/api/feedback", feedbackRoutes);
  app.use("/api/chat", chatRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
