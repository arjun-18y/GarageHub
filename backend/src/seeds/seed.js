import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { Bill } from "../models/Bill.js";
import { Chat } from "../models/Chat.js";
import { Feedback } from "../models/Feedback.js";
import { Inventory } from "../models/Inventory.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { User } from "../models/User.js";
import { Vehicle } from "../models/Vehicle.js";
import { JOB_STATUS, MECHANIC_STATUS, PAYMENT_STATUS, USER_ROLES } from "../utils/constants.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    Bill.deleteMany({}),
    Chat.deleteMany({}),
    Feedback.deleteMany({}),
    Inventory.deleteMany({}),
    ServiceJob.deleteMany({}),
    Vehicle.deleteMany({}),
    User.deleteMany({})
  ]);

  const [admin, mechanic, client] = await User.create([
    {
      name: "Garage Admin",
      email: "admin@garagehub.com",
      password: "Password123",
      role: USER_ROLES.ADMIN
    },
    {
      name: "Ravi Mechanic",
      email: "mechanic@garagehub.com",
      password: "Password123",
      role: USER_ROLES.MECHANIC,
      status: MECHANIC_STATUS.FREE
    },
    {
      name: "Aman Client",
      email: "client@garagehub.com",
      password: "Password123",
      role: USER_ROLES.CLIENT
    }
  ]);

  const inventoryItems = await Inventory.create([
    { partName: "Tyres", quantity: 20, price: 4500, supplier: "AutoSuppliers Pvt Ltd", lowStockThreshold: 5 },
    { partName: "Oil", quantity: 60, price: 800, supplier: "LubeCorp", lowStockThreshold: 10 },
    { partName: "Brake pads", quantity: 30, price: 2200, supplier: "BrakeTech", lowStockThreshold: 8 },
    { partName: "Spark plugs", quantity: 40, price: 450, supplier: "Sparkline", lowStockThreshold: 12 }
  ]);

  const vehicle = await Vehicle.create({
    clientId: client._id,
    model: "Honda City",
    number: "MH12AB1234",
    kmTravelled: 42000
  });

  const job = await ServiceJob.create({
    vehicleId: vehicle._id,
    clientId: client._id,
    mechanicId: mechanic._id,
    status: JOB_STATUS.COMPLETED,
    issueDescription: "Brake noise and routine servicing",
    sparePartsUsed: [
      {
        inventoryId: inventoryItems[2]._id,
        partName: "Brake pads",
        quantity: 1,
        unitPrice: 2200,
        totalPrice: 2200
      },
      {
        inventoryId: inventoryItems[1]._id,
        partName: "Oil",
        quantity: 1,
        unitPrice: 800,
        totalPrice: 800
      }
    ],
    laborCost: 1500,
    totalCost: 5310,
    paymentStatus: PAYMENT_STATUS.PAID
  });

  vehicle.serviceHistory.push({
    jobId: job._id,
    status: JOB_STATUS.COMPLETED,
    completedAt: new Date()
  });
  await vehicle.save();

  await Bill.create({
    jobId: job._id,
    breakdown: {
      customerName: client.name,
      vehicleNumber: vehicle.number,
      serviceDetails: "Brake pad replacement and service",
      laborCharges: 1500,
      sparePartsCost: 3000
    },
    GST: 810,
    totalAmount: 5310,
    paymentStatus: PAYMENT_STATUS.PAID
  });

  await Feedback.create({
    jobId: job._id,
    clientId: client._id,
    rating: 5,
    review: "Excellent and timely service."
  });

  await Chat.create({
    senderId: client._id,
    receiverId: admin._id,
    message: "Please share service completion details."
  });

  // eslint-disable-next-line no-console
  console.log("Seed completed");
  process.exit(0);
};

seed().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", error);
  process.exit(1);
});
