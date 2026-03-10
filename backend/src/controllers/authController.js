import crypto from "crypto";
import { PasswordResetToken } from "../models/PasswordResetToken.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/jwt.js";
import { sendEmailSimulation } from "../utils/mailSimulator.js";

const authPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  status: user.status
});

const normalizeEmail = (email = "") => email.trim().toLowerCase();

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  const normalizedEmail = normalizeEmail(email);

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw new ApiError(409, "Email already exists");

  const user = await User.create({ name, email: normalizedEmail, password, role, phone: phone || "" });
  const token = generateToken({ id: user._id, role: user.role });

  res.status(201).json(
    apiResponse({
      message: "Signup successful",
      data: { token, user: authPayload(user) }
    })
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = normalizeEmail(email);

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw new ApiError(401, "Invalid credentials");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, "Invalid credentials");

  const token = generateToken({ id: user._id, role: user.role });

  res.json(
    apiResponse({
      message: "Login successful",
      data: { token, user: authPayload(user) }
    })
  );
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = normalizeEmail(email);
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw new ApiError(404, "User not found");

  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 20);

  await PasswordResetToken.create({
    userId: user._id,
    token,
    expiresAt
  });

  sendEmailSimulation({
    to: user.email,
    subject: "GarageHub Password Reset",
    text: `Use this token to reset your password: ${token}\nThis token expires in 20 minutes.`
  });

  res.json(
    apiResponse({
      message: "Password reset token generated and sent (simulated)"
    })
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;

  const resetRecord = await PasswordResetToken.findOne({ token });
  if (!resetRecord || resetRecord.expiresAt < new Date()) {
    throw new ApiError(400, "Invalid or expired reset token");
  }

  const user = await User.findById(resetRecord.userId);
  if (!user) throw new ApiError(404, "User not found");

  user.password = newPassword;
  await user.save();
  await PasswordResetToken.deleteMany({ userId: user._id });

  res.json(apiResponse({ message: "Password reset successful" }));
});

export const getMe = asyncHandler(async (req, res) => {
  res.json(
    apiResponse({
      data: req.user
    })
  );
});
