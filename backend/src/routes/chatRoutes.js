import { Router } from "express";
import { getConversation, sendMessage } from "../controllers/chatController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { sendMessageValidator } from "../validators/chatValidator.js";

const router = Router();
router.use(protect);

router.post("/", sendMessageValidator, validateRequest, sendMessage);
router.get("/:userId", getConversation);

export default router;
