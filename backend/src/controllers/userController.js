import { ServiceJob } from "../models/ServiceJob.js";
import { User } from "../models/User.js";
import { Vehicle } from "../models/Vehicle.js";
import { getJobReport } from "../services/reportService.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { JOB_STATUS, MECHANIC_STATUS, PAYMENT_STATUS, USER_ROLES } from "../utils/constants.js";

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(apiResponse({ data: users }));
});

export const getMyProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(apiResponse({ data: user }));
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true
  }).select("-password");

  res.json(apiResponse({ message: "Profile updated", data: user }));
});

export const listMechanics = asyncHandler(async (_req, res) => {
  const mechanics = await User.find({ role: USER_ROLES.MECHANIC }).select("-password");
  res.json(apiResponse({ data: mechanics }));
});

export const listAdmins = asyncHandler(async (_req, res) => {
  const admins = await User.find({ role: USER_ROLES.ADMIN }).select("-password");
  res.json(apiResponse({ data: admins }));
});

export const updateMechanicAvailability = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const mechanic = await User.findOneAndUpdate(
    { _id: req.user._id, role: USER_ROLES.MECHANIC },
    { status },
    { new: true }
  ).select("-password");

  res.json(apiResponse({ message: "Availability updated", data: mechanic }));
});

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const [totalVehicles, activeJobs, completedJobs, revenueSummary, workers] = await Promise.all([
    Vehicle.countDocuments(),
    ServiceJob.countDocuments({ status: { $in: [JOB_STATUS.ACCEPTED, JOB_STATUS.IN_PROGRESS] } }),
    ServiceJob.countDocuments({ status: JOB_STATUS.COMPLETED }),
    ServiceJob.aggregate([
      { $match: { paymentStatus: PAYMENT_STATUS.PAID } },
      { $group: { _id: null, revenue: { $sum: "$totalCost" } } }
    ]),
    User.aggregate([
      { $match: { role: USER_ROLES.MECHANIC } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ])
  ]);

  const workerSummary = {
    on_work: 0,
    free: 0,
    on_leave: 0
  };
  workers.forEach((entry) => {
    workerSummary[entry._id] = entry.count;
  });

  res.json(
    apiResponse({
      data: {
        totalVehicles,
        activeJobs,
        completedJobs,
        revenueSummary: revenueSummary[0]?.revenue || 0,
        workersOnWork: workerSummary.on_work,
        workersFree: workerSummary.free,
        workersOnLeave: workerSummary.on_leave
      }
    })
  );
});

export const reportDaily = asyncHandler(async (_req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const report = await getJobReport({ startDate: start, endDate: end });
  res.json(apiResponse({ data: report }));
});

export const reportMonthly = asyncHandler(async (_req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  const report = await getJobReport({ startDate: start, endDate: end });
  res.json(apiResponse({ data: report }));
});
