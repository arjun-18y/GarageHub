import { Router } from "express";
import {
  acceptOrDeclineJob,
  addSparePartToJob,
  assignMechanic,
  createJob,
  getServiceCatalog,
  getJobs,
  simulatePayment,
  updateJobStatus,
  updateLaborCost,
  updatePaymentStatus
} from "../controllers/jobController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { USER_ROLES } from "../utils/constants.js";
import {
  addSparePartValidator,
  assignMechanicValidator,
  createJobValidator,
  updatePaymentValidator,
  updateStatusValidator
} from "../validators/jobValidator.js";
import { body } from "express-validator";

const router = Router();

router.use(protect);

router.get("/service-catalog", getServiceCatalog);
router.get("/", getJobs);
router.post("/", authorize(USER_ROLES.CLIENT), createJobValidator, validateRequest, createJob);
router.patch(
  "/:jobId/decision",
  authorize(USER_ROLES.ADMIN),
  updateStatusValidator,
  validateRequest,
  acceptOrDeclineJob
);
router.patch(
  "/:jobId/assign",
  authorize(USER_ROLES.ADMIN),
  assignMechanicValidator,
  validateRequest,
  assignMechanic
);
router.patch(
  "/:jobId/status",
  authorize(USER_ROLES.ADMIN, USER_ROLES.MECHANIC),
  updateStatusValidator,
  validateRequest,
  updateJobStatus
);
router.patch(
  "/:jobId/spare-parts",
  authorize(USER_ROLES.MECHANIC),
  addSparePartValidator,
  validateRequest,
  addSparePartToJob
);
router.patch(
  "/:jobId/labor",
  authorize(USER_ROLES.ADMIN),
  body("laborCost").isFloat({ min: 0 }),
  validateRequest,
  updateLaborCost
);
router.patch(
  "/:jobId/payment",
  authorize(USER_ROLES.ADMIN),
  updatePaymentValidator,
  validateRequest,
  updatePaymentStatus
);
router.post("/:jobId/pay", authorize(USER_ROLES.CLIENT), simulatePayment);

export default router;
