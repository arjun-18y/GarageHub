import { body } from "express-validator";

export const createFeedbackValidator = [
  body("jobId").isMongoId().withMessage("Valid job ID is required"),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5"),
  body("review").optional().trim()
];
