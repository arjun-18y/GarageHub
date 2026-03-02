import { body } from "express-validator";

export const createVehicleValidator = [
  body("model").trim().notEmpty().withMessage("Car model is required"),
  body("number").trim().notEmpty().withMessage("Car number is required"),
  body("kmTravelled").isInt({ min: 0 }).withMessage("KM traveled must be a non-negative number")
];
