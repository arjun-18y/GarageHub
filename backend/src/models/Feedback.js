import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceJob",
      required: true
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    review: {
      type: String,
      trim: true,
      default: ""
    }
  },
  { timestamps: true }
);

feedbackSchema.index({ jobId: 1, clientId: 1 }, { unique: true });

export const Feedback = mongoose.model("Feedback", feedbackSchema);
