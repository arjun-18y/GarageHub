import { Inventory } from "../models/Inventory.js";
import { env } from "../config/env.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const upsertInventoryPart = asyncHandler(async (req, res) => {
  const { partName, quantity, price, supplier, lowStockThreshold } = req.body;

  const item = await Inventory.findOneAndUpdate(
    { partName: partName.trim() },
    {
      quantity,
      price,
      supplier,
      lowStockThreshold: lowStockThreshold ?? env.lowStockDefaultThreshold
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  res.status(201).json(apiResponse({ message: "Inventory updated", data: item }));
});

export const getInventory = asyncHandler(async (_req, res) => {
  const items = await Inventory.find().sort({ partName: 1 });
  res.json(apiResponse({ data: items }));
});

export const getLowStock = asyncHandler(async (_req, res) => {
  const lowStockItems = await Inventory.find({
    $expr: { $lte: ["$quantity", "$lowStockThreshold"] }
  }).sort({ quantity: 1 });

  res.json(apiResponse({ data: lowStockItems }));
});
