import mongoose from "mongoose";
import { JOB_STATUS, PAYMENT_STATUS, SERVICE_CATALOG } from "../utils/constants.js";

const sparePartUsedSchema = new mongoose.Schema(
  {
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory"
    },
    partName: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const serviceJobSchema = new mongoose.Schema(
  {
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
      index: true
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    mechanicId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    status: {
      type: String,
      enum: Object.values(JOB_STATUS),
      default: JOB_STATUS.PENDING
    },
    issueDescription: {
      type: String,
      required: true,
      trim: true
    },
    requestedServices: {
      type: [String],
      enum: SERVICE_CATALOG,
      default: []
    },
    specialRequest: {
      type: String,
      trim: true,
      default: ""
    },
    sparePartsUsed: {
      type: [sparePartUsedSchema],
      default: []
    },
    laborCost: {
      type: Number,
      default: 500,
      min: 0
    },
    totalCost: {
      type: Number,
      default: 0,
      min: 0
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING
    }
  },
  { timestamps: true }
);

serviceJobSchema.index({ status: 1, mechanicId: 1 });

export const ServiceJob = mongoose.model("ServiceJob", serviceJobSchema);
