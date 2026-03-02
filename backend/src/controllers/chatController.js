import { Chat } from "../models/Chat.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, message } = req.body;

  const receiver = await User.findById(receiverId);
  if (!receiver) throw new ApiError(404, "Receiver not found");

  const chatMessage = await Chat.create({
    senderId: req.user._id,
    receiverId,
    message
  });

  if (req.io) {
    req.io.to(receiverId.toString()).emit("chat:new", chatMessage);
  }

  res.status(201).json(apiResponse({ message: "Message sent", data: chatMessage }));
});

export const getConversation = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const messages = await Chat.find({
    $or: [
      { senderId: req.user._id, receiverId: userId },
      { senderId: userId, receiverId: req.user._id }
    ]
  })
    .sort({ createdAt: 1 })
    .populate("senderId", "name role")
    .populate("receiverId", "name role");

  res.json(apiResponse({ data: messages }));
});
