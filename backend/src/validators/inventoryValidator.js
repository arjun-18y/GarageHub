import { body } from "express-validator";

export const upsertInventoryValidator = [
  body("partName").trim().notEmpty().withMessage("Part name is required"),
  body("quantity").isInt({ min: 0 }).withMessage("Quantity must be non-negative"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be non-negative"),
  body("supplier").optional().trim().notEmpty().withMessage("Supplier cannot be empty"),
  body("lowStockThreshold")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Low stock threshold must be non-negative")
];
