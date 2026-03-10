import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  full_name: {
    type: String,
    required: [true, "Full name is required"],
    minLength:[3,"Invalid Full Name"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    lowercase: true,
    unique: true,
    trim: true,
    match: [/\S+@\S+\.\S+/, "Invalid email"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minLength:[8,"Password is not strong"]
  },
   refreshToken: String,
   loginAttempts: {
    type: Number,
    default: 0
  },

  lockUntil: {
    type: Date
  }
});

userSchema.methods.isLocked = function() {
    return Boolean(this.lockUntil && this.lockUntil > Date.now())
}
const User = mongoose.model("User",userSchema)
export default User
