import { ServiceJob } from "../models/ServiceJob.js";
import { PAYMENT_STATUS } from "../utils/constants.js";

export const getJobReport = async ({ startDate, endDate }) => {
  const match = {
    createdAt: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  };

  const [summary] = await ServiceJob.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalJobs: { $sum: 1 },
        completedJobs: {
          $sum: {
            $cond: [{ $eq: ["$paymentStatus", PAYMENT_STATUS.PAID] }, 1, 0]
          }
        },
        revenue: {
          $sum: {
            $cond: [{ $eq: ["$paymentStatus", PAYMENT_STATUS.PAID] }, "$totalCost", 0]
          }
        }
      }
    }
  ]);

  return (
    summary || {
      totalJobs: 0,
      completedJobs: 0,
      revenue: 0
    }
  );
};
