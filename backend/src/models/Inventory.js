import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    partName: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    supplier: {
      type: String,
      trim: true,
      default: "N/A"
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      min: 0,
      default: 10
    }
  },
  { timestamps: true }
);

export const Inventory = mongoose.model("Inventory", inventorySchema);
