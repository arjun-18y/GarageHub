import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { Bill } from "../models/Bill.js";
import { Chat } from "../models/Chat.js";
import { Feedback } from "../models/Feedback.js";
import { Inventory } from "../models/Inventory.js";
import { PasswordResetToken } from "../models/PasswordResetToken.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { User } from "../models/User.js";
import { Vehicle } from "../models/Vehicle.js";

dotenv.config();

const clean = async () => {
  await connectDB();

  await Promise.all([
    Bill.deleteMany({}),
    Chat.deleteMany({}),
    Feedback.deleteMany({}),
    Inventory.deleteMany({}),
    PasswordResetToken.deleteMany({}),
    ServiceJob.deleteMany({}),
    Vehicle.deleteMany({}),
    User.deleteMany({})
  ]);

  // eslint-disable-next-line no-console
  console.log("Database cleaned. No predefined data remains.");
  process.exit(0);
};

clean().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Clean failed:", error);
  process.exit(1);
});
