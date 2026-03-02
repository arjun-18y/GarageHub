import { Router } from "express";
import {
  forgotPassword,
  getMe,
  login,
  resetPassword,
  signup
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  forgotPasswordValidator,
  loginValidator,
  resetPasswordValidator,
  signupValidator
} from "../validators/authValidator.js";

const router = Router();

router.post("/signup", signupValidator, validateRequest, signup);
router.post("/login", loginValidator, validateRequest, login);
router.post("/forgot-password", forgotPasswordValidator, validateRequest, forgotPassword);
router.post("/reset-password", resetPasswordValidator, validateRequest, resetPassword);
router.get("/me", protect, getMe);

export default router;
