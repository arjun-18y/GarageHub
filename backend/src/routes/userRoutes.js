import { Router } from "express";
import {
  getAdminDashboard,
  listAdmins,
  getMyProfile,
  listMechanics,
  listUsers,
  reportDaily,
  reportMonthly,
  updateMyProfile,
  updateMechanicAvailability
} from "../controllers/userController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { USER_ROLES } from "../utils/constants.js";
import { body } from "express-validator";
import { MECHANIC_STATUS } from "../utils/constants.js";
import { updateProfileValidator } from "../validators/userValidator.js";

const router = Router();

router.use(protect);

router.get("/me", getMyProfile);
router.put("/me", updateProfileValidator, validateRequest, updateMyProfile);
router.get("/", authorize(USER_ROLES.ADMIN), listUsers);
router.get("/admins", listAdmins);
router.get("/mechanics", authorize(USER_ROLES.ADMIN), listMechanics);
router.patch(
  "/mechanic/status",
  authorize(USER_ROLES.MECHANIC),
  body("status").isIn(Object.values(MECHANIC_STATUS)),
  validateRequest,
  updateMechanicAvailability
);

router.get("/admin/dashboard", authorize(USER_ROLES.ADMIN), getAdminDashboard);
router.get("/admin/reports/daily", authorize(USER_ROLES.ADMIN), reportDaily);
router.get("/admin/reports/monthly", authorize(USER_ROLES.ADMIN), reportMonthly);

export default router;
