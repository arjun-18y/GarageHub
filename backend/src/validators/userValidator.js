import { body } from "express-validator";

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2 })
    .withMessage("Name must be at least 2 characters"),
  body("phone")
    .optional()
    .trim()
    .matches(/^[0-9+\-\s]{7,15}$/)
    .withMessage("Phone must be a valid contact number")
];
