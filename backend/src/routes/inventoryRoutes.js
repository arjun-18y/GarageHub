import { Router } from "express";
import { getInventory, getLowStock, upsertInventoryPart } from "../controllers/inventoryController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { USER_ROLES } from "../utils/constants.js";
import { upsertInventoryValidator } from "../validators/inventoryValidator.js";

const router = Router();

router.use(protect);
router.get("/", getInventory);
router.get("/low-stock", authorize(USER_ROLES.ADMIN), getLowStock);
router.post("/", authorize(USER_ROLES.ADMIN), upsertInventoryValidator, validateRequest, upsertInventoryPart);

export default router;
