import { body } from "express-validator";
import { USER_ROLES } from "../utils/constants.js";

export const signupValidator = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().toLowerCase().isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^[0-9+\-\s]{7,15}$/)
    .withMessage("Phone must be a valid contact number"),
  body("role").isIn(Object.values(USER_ROLES)).withMessage("Invalid role")
];

export const loginValidator = [
  body("email").trim().toLowerCase().isEmail().withMessage("Valid email is required"),
  body("password").notEmpty().withMessage("Password is required")
];

export const forgotPasswordValidator = [
  body("email").trim().toLowerCase().isEmail().withMessage("Valid email is required")
];

export const resetPasswordValidator = [
  body("token").notEmpty().withMessage("Reset token is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
];
