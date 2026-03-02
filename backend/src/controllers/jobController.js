import mongoose from "mongoose";
import { Inventory } from "../models/Inventory.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { User } from "../models/User.js";
import { Vehicle } from "../models/Vehicle.js";
import { generateOrUpdateBillForJob } from "../services/billingService.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  JOB_STATUS,
  MECHANIC_STATUS,
  PAYMENT_STATUS,
  SERVICE_CATALOG,
  USER_ROLES
} from "../utils/constants.js";

const emitStatusUpdate = (req, payload) => {
  if (req.io) {
    req.io.emit("job:status", payload);
  }
};

export const createJob = asyncHandler(async (req, res) => {
  const { vehicleId, issueDescription, requestedServices, specialRequest } = req.body;

  const vehicle = await Vehicle.findOne({ _id: vehicleId, clientId: req.user._id });
  if (!vehicle) throw new ApiError(404, "Vehicle not found for this client");

  const resolvedIssueDescription =
    issueDescription?.trim() ||
    specialRequest?.trim() ||
    `Requested services: ${requestedServices.join(", ")}`;

  const job = await ServiceJob.create({
    vehicleId,
    clientId: req.user._id,
    issueDescription: resolvedIssueDescription,
    requestedServices,
    specialRequest: specialRequest?.trim() || ""
  });

  res.status(201).json(
    apiResponse({
      message: "Service booking created",
      data: job
    })
  );
});

export const getServiceCatalog = asyncHandler(async (_req, res) => {
  res.json(apiResponse({ data: SERVICE_CATALOG }));
});

export const getJobs = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === USER_ROLES.CLIENT) {
    filter.clientId = req.user._id;
  }
  if (req.user.role === USER_ROLES.MECHANIC) {
    filter.mechanicId = req.user._id;
  }

  const jobs = await ServiceJob.find(filter)
    .populate("vehicleId", "model number kmTravelled")
    .populate("clientId", "name email")
    .populate("mechanicId", "name email status")
    .sort({ createdAt: -1 });

  res.json(apiResponse({ data: jobs }));
});

export const acceptOrDeclineJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status } = req.body;

  if (![JOB_STATUS.ACCEPTED, JOB_STATUS.DECLINED].includes(status)) {
    throw new ApiError(400, "Status must be accepted or declined");
  }

  const job = await ServiceJob.findByIdAndUpdate(jobId, { status }, { new: true });
  if (!job) throw new ApiError(404, "Job not found");

  emitStatusUpdate(req, { jobId: job._id, status: job.status });

  res.json(apiResponse({ message: `Job ${status}`, data: job }));
});

export const assignMechanic = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { mechanicId } = req.body;

  const mechanic = await User.findOne({ _id: mechanicId, role: USER_ROLES.MECHANIC });
  if (!mechanic) throw new ApiError(404, "Mechanic not found");

  const job = await ServiceJob.findByIdAndUpdate(
    jobId,
    {
      mechanicId,
      status: JOB_STATUS.IN_PROGRESS
    },
    { new: true }
  );

  if (!job) throw new ApiError(404, "Job not found");

  mechanic.status = MECHANIC_STATUS.ON_WORK;
  await mechanic.save();

  emitStatusUpdate(req, { jobId: job._id, status: job.status, mechanicId });

  res.json(apiResponse({ message: "Mechanic assigned", data: job }));
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status } = req.body;

  const job = await ServiceJob.findById(jobId);
  if (!job) throw new ApiError(404, "Job not found");

  if (req.user.role === USER_ROLES.MECHANIC && String(job.mechanicId) !== String(req.user._id)) {
    throw new ApiError(403, "Cannot update unassigned job");
  }

  job.status = status;
  await job.save();

  if (status === JOB_STATUS.COMPLETED && job.mechanicId) {
    await User.findByIdAndUpdate(job.mechanicId, { status: MECHANIC_STATUS.FREE });
    await Vehicle.findByIdAndUpdate(job.vehicleId, {
      $push: { serviceHistory: { jobId: job._id, status, completedAt: new Date() } }
    });
    await generateOrUpdateBillForJob(job._id, "Service completed");
  }

  emitStatusUpdate(req, { jobId: job._id, status: job.status });

  res.json(apiResponse({ message: "Job status updated", data: job }));
});

export const addSparePartToJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { inventoryId, quantity } = req.body;

  const job = await ServiceJob.findById(jobId);
  if (!job) throw new ApiError(404, "Job not found");

  if (req.user.role === USER_ROLES.MECHANIC && String(job.mechanicId) !== String(req.user._id)) {
    throw new ApiError(403, "Cannot update unassigned job");
  }

  const inventory = await Inventory.findById(inventoryId);
  if (!inventory) throw new ApiError(404, "Inventory part not found");
  if (inventory.quantity < quantity) throw new ApiError(400, "Insufficient inventory stock");

  inventory.quantity -= quantity;
  await inventory.save();

  const totalPrice = Number((inventory.price * quantity).toFixed(2));
  job.sparePartsUsed.push({
    inventoryId: inventory._id,
    partName: inventory.partName,
    quantity,
    unitPrice: inventory.price,
    totalPrice
  });
  await job.save();

  await generateOrUpdateBillForJob(job._id, "Spare parts updated");

  res.json(apiResponse({ message: "Spare part added to job", data: job }));
});

export const updateLaborCost = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { laborCost } = req.body;

  if (!mongoose.isValidObjectId(jobId)) throw new ApiError(400, "Invalid job ID");

  const job = await ServiceJob.findByIdAndUpdate(
    jobId,
    { laborCost: Number(laborCost || 0) },
    { new: true }
  );
  if (!job) throw new ApiError(404, "Job not found");

  await generateOrUpdateBillForJob(job._id, "Labor updated");

  res.json(apiResponse({ message: "Labor cost updated", data: job }));
});

export const updatePaymentStatus = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { paymentStatus } = req.body;

  const job = await ServiceJob.findByIdAndUpdate(jobId, { paymentStatus }, { new: true });
  if (!job) throw new ApiError(404, "Job not found");

  await generateOrUpdateBillForJob(job._id, "Payment status updated");

  res.json(apiResponse({ message: "Payment status updated", data: job }));
});

export const simulatePayment = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await ServiceJob.findOne({ _id: jobId, clientId: req.user._id });
  if (!job) throw new ApiError(404, "Job not found");

  job.paymentStatus = PAYMENT_STATUS.PAID;
  await job.save();

  await generateOrUpdateBillForJob(job._id, "Payment completed");

  res.json(apiResponse({ message: "Payment successful", data: { jobId, paymentStatus: job.paymentStatus } }));
});
