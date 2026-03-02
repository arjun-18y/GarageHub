import { Vehicle } from "../models/Vehicle.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.create({
    ...req.body,
    clientId: req.user._id
  });

  res.status(201).json(
    apiResponse({
      message: "Vehicle added successfully",
      data: vehicle
    })
  );
});

export const getMyVehicles = asyncHandler(async (req, res) => {
  const vehicles = await Vehicle.find({ clientId: req.user._id }).sort({ createdAt: -1 });
  res.json(apiResponse({ data: vehicles }));
});

export const getAllVehicles = asyncHandler(async (_req, res) => {
  const vehicles = await Vehicle.find().populate("clientId", "name email").sort({ createdAt: -1 });
  res.json(apiResponse({ data: vehicles }));
});
