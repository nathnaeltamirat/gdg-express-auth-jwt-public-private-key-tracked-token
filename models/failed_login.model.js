import mongoose from "mongoose";

const failedLoginSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  attempts: {
    type: Number,
    required: true,
    default: 1,
  },
  locked_until: {
    type: Date,
    default: null,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// Index to quickly find by email and auto-expire old records after 10 minutes
failedLoginSchema.index({ email: 1 });
failedLoginSchema.index({ created_at: 1 }, { expireAfterSeconds: 600 });

const FailedLogin = mongoose.model("FailedLogin", failedLoginSchema);

export default FailedLogin;

