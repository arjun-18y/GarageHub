import { Router } from "express";
import { createFeedback, getFeedback } from "../controllers/feedbackController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { USER_ROLES } from "../utils/constants.js";
import { createFeedbackValidator } from "../validators/feedbackValidator.js";

const router = Router();
router.use(protect);

router.post(
  "/",
  authorize(USER_ROLES.CLIENT),
  createFeedbackValidator,
  validateRequest,
  createFeedback
);
router.get("/", getFeedback);

export default router;
