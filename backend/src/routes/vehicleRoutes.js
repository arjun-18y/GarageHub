import { Router } from "express";
import { createVehicle, getAllVehicles, getMyVehicles } from "../controllers/vehicleController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { USER_ROLES } from "../utils/constants.js";
import { createVehicleValidator } from "../validators/vehicleValidator.js";

const router = Router();

router.use(protect);
router.post("/", authorize(USER_ROLES.CLIENT), createVehicleValidator, validateRequest, createVehicle);
router.get("/my", authorize(USER_ROLES.CLIENT), getMyVehicles);
router.get("/", authorize(USER_ROLES.ADMIN), getAllVehicles);

export default router;
