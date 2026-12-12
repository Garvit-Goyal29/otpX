import mongoose from "mongoose";

const smtpSenderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    smtpProvider: {
      type: String,
      required: true,
    },
    smtpHost: {
      type: String,
      required: true,
    },
    port: {
      type: String,
      required: true,
    },
    smtpEmail: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    appPass: {
      type: String,
      required: true,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const SmtpSender = mongoose.model("SmtpSender", smtpSenderSchema);

export default SmtpSender;
