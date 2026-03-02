import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    model: {
      type: String,
      required: true,
      trim: true
    },
    number: {
      type: String,
      required: true,
      trim: true,
      uppercase: true
    },
    kmTravelled: {
      type: Number,
      required: true,
      min: 0
    },
    serviceHistory: [
      {
        jobId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ServiceJob"
        },
        status: String,
        completedAt: Date
      }
    ]
  },
  { timestamps: true }
);

vehicleSchema.index({ number: 1, clientId: 1 }, { unique: true });

export const Vehicle = mongoose.model("Vehicle", vehicleSchema);
