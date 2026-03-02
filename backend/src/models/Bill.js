import mongoose from "mongoose";
import { PAYMENT_STATUS } from "../utils/constants.js";

const billSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceJob",
      required: true,
      unique: true
    },
    breakdown: {
      customerName: String,
      vehicleNumber: String,
      serviceDetails: {
        type: String,
        default: ""
      },
      serviceItems: {
        type: [
          {
            serviceName: String,
            price: Number
          }
        ],
        default: []
      },
      serviceBaseCost: {
        type: Number,
        default: 0,
        min: 0
      },
      laborCharges: {
        type: Number,
        required: true,
        min: 0
      },
      sparePartsCost: {
        type: Number,
        required: true,
        min: 0
      }
    },
    GST: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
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

export const Bill = mongoose.model("Bill", billSchema);
