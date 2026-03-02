import { Feedback } from "../models/Feedback.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { JOB_STATUS, USER_ROLES } from "../utils/constants.js";

export const createFeedback = asyncHandler(async (req, res) => {
  const { jobId, rating, review } = req.body;

  const job = await ServiceJob.findOne({ _id: jobId, clientId: req.user._id });
  if (!job) throw new ApiError(404, "Job not found");
  if (job.status !== JOB_STATUS.COMPLETED) {
    throw new ApiError(400, "Feedback allowed only after completion");
  }

  const feedback = await Feedback.create({
    jobId,
    clientId: req.user._id,
    rating,
    review
  });

  res.status(201).json(apiResponse({ message: "Feedback submitted", data: feedback }));
});

export const getFeedback = asyncHandler(async (req, res) => {
  const filter = req.user.role === USER_ROLES.CLIENT ? { clientId: req.user._id } : {};
  const feedback = await Feedback.find(filter)
    .populate("clientId", "name email")
    .populate("jobId", "status issueDescription")
    .sort({ createdAt: -1 });

  res.json(apiResponse({ data: feedback }));
});
