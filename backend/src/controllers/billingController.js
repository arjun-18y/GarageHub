import { Bill } from "../models/Bill.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { generateOrUpdateBillForJob } from "../services/billingService.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { USER_ROLES } from "../utils/constants.js";
import { streamInvoicePDF } from "../utils/pdfInvoice.js";

export const generateBill = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const bill = await generateOrUpdateBillForJob(jobId, "Auto-generated bill");
  res.json(apiResponse({ message: "Bill generated", data: bill }));
});

export const getBillByJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const bill = await Bill.findOne({ jobId });
  if (!bill) throw new ApiError(404, "Bill not found");

  if (req.user.role === USER_ROLES.CLIENT) {
    const job = await ServiceJob.findById(jobId);
    if (!job || String(job.clientId) !== String(req.user._id)) {
      throw new ApiError(403, "Unauthorized bill access");
    }
  }

  res.json(apiResponse({ data: bill }));
});

export const getBills = asyncHandler(async (req, res) => {
  if (req.user.role === USER_ROLES.CLIENT) {
    const clientJobs = await ServiceJob.find({ clientId: req.user._id }).select("_id");
    const jobIds = clientJobs.map((job) => job._id);
    const bills = await Bill.find({ jobId: { $in: jobIds } }).sort({ createdAt: -1 });
    return res.json(apiResponse({ data: bills }));
  }

  const bills = await Bill.find().sort({ createdAt: -1 });
  return res.json(apiResponse({ data: bills }));
});

export const invoicePdf = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.billId);
  if (!bill) throw new ApiError(404, "Bill not found");
  streamInvoicePDF({ bill, res });
});
