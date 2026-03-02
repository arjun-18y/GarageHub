import { body } from "express-validator";
import { JOB_STATUS, PAYMENT_STATUS, SERVICE_CATALOG } from "../utils/constants.js";

export const createJobValidator = [
  body("vehicleId").isMongoId().withMessage("Valid vehicle ID is required"),
  body("requestedServices")
    .isArray({ min: 1 })
    .withMessage("Select at least one service"),
  body("requestedServices.*")
    .isIn(SERVICE_CATALOG)
    .withMessage("Invalid service selected"),
  body("issueDescription")
    .optional()
    .trim(),
  body("specialRequest")
    .optional()
    .trim()
];

export const assignMechanicValidator = [
  body("mechanicId").isMongoId().withMessage("Valid mechanic ID is required")
];

export const updateStatusValidator = [
  body("status").isIn(Object.values(JOB_STATUS)).withMessage("Invalid job status")
];

export const addSparePartValidator = [
  body("inventoryId").isMongoId().withMessage("Valid inventory ID is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1")
];

export const updatePaymentValidator = [
  body("paymentStatus").isIn(Object.values(PAYMENT_STATUS)).withMessage("Invalid payment status")
];
