import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_PUBLIC_KEY } from "../config/env.js";
import User from "../models/user.model.js";

export const authenticateAccessToken = async (req, res, next) => {
  try {
    const token =
      req.cookies?.access_token || 
      req.headers.authorization?.split(" ")[1]; // "Bearer <token>"

    if (!token) {
      return res.status(401).json({ success: false, message: "Access token missing" });
    }

    const decoded = jwt.verify(token, ACCESS_TOKEN_PUBLIC_KEY);

    // <-- Fix here: use decoded.id
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    req.user = user; // attach user to request
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
