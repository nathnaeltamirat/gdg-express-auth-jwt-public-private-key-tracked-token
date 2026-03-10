import mongoose from "mongoose"; 
import { MONGODB_URI } from "../config/env.js";

const connectToDatabase = async () => {
  try {
    if (!MONGODB_URI) {   // ✅ use the correct variable
      throw new Error("MONGODB_URI is not defined in environment");
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");

  } catch (error) {
    console.error("Failed to connect to database:", error);
    process.exit(1);
  }
};

export default connectToDatabase;