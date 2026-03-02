import { Bill } from "../models/Bill.js";
import { ServiceJob } from "../models/ServiceJob.js";
import { Vehicle } from "../models/Vehicle.js";
import { SERVICE_PRICE_MAP } from "../utils/constants.js";

const GST_RATE = 0.18;

export const calculateJobTotals = (job) => {
  const serviceItems = (job.requestedServices || []).map((serviceName) => ({
    serviceName,
    price: Number(SERVICE_PRICE_MAP[serviceName] || 0)
  }));
  const serviceBaseCost = serviceItems.reduce((acc, item) => acc + item.price, 0);
  const sparePartsCost = job.sparePartsUsed.reduce((acc, item) => acc + item.totalPrice, 0);
  const laborCharges = job.laborCost || 0;
  const subTotal = serviceBaseCost + sparePartsCost + laborCharges;
  const GST = Number((subTotal * GST_RATE).toFixed(2));
  const totalAmount = Number((subTotal + GST).toFixed(2));

  return { serviceItems, serviceBaseCost, sparePartsCost, laborCharges, GST, totalAmount };
};

export const generateOrUpdateBillForJob = async (jobId, serviceDetails = "") => {
  const job = await ServiceJob.findById(jobId).populate("clientId", "name").lean();
  if (!job) throw new Error("Job not found");

  const vehicle = await Vehicle.findById(job.vehicleId).lean();
  if (!vehicle) throw new Error("Vehicle not found");

  const totals = calculateJobTotals(job);
  const autoServiceDetails = [
    ...(totals.serviceItems.length
      ? [
          totals.serviceItems
            .map((item) => `${item.serviceName} (INR ${item.price})`)
            .join(", ")
        ]
      : []),
    ...(job.specialRequest ? [`Special request: ${job.specialRequest}`] : [])
  ].join(" | ");

  const payload = {
    jobId: job._id,
    breakdown: {
      customerName: job.clientId?.name || "Unknown",
      vehicleNumber: vehicle.number,
      serviceDetails: serviceDetails || autoServiceDetails || "General service",
      serviceItems: totals.serviceItems,
      serviceBaseCost: totals.serviceBaseCost,
      laborCharges: totals.laborCharges,
      sparePartsCost: totals.sparePartsCost
    },
    GST: totals.GST,
    totalAmount: totals.totalAmount,
    paymentStatus: job.paymentStatus
  };

  const bill = await Bill.findOneAndUpdate({ jobId: job._id }, payload, {
    new: true,
    upsert: true,
    setDefaultsOnInsert: true
  });

  await ServiceJob.findByIdAndUpdate(jobId, { totalCost: totals.totalAmount });

  return bill;
};
