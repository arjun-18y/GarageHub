import { body } from "express-validator";

export const sendMessageValidator = [
  body("receiverId").isMongoId().withMessage("Valid receiver ID is required"),
  body("message").trim().notEmpty().withMessage("Message is required")
];
