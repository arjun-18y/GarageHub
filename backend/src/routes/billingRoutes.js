import { Router } from "express";
import {
  generateBill,
  getBillByJob,
  getBills,
  invoicePdf
} from "../controllers/billingController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { USER_ROLES } from "../utils/constants.js";

const router = Router();
router.use(protect);

router.get("/", getBills);
router.post("/:jobId/generate", authorize(USER_ROLES.ADMIN), generateBill);
router.get("/job/:jobId", getBillByJob);
router.get("/:billId/pdf", authorize(USER_ROLES.ADMIN, USER_ROLES.CLIENT), invoicePdf);

export default router;
