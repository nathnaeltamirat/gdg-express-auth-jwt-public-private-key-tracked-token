import { Router } from "express";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authenticateAccessToken } from "../middlewares/authenticate.middleware.js";
import { ACCESS_TOKEN_PRIVATE_KEY, ACCESS_TOKEN_EXPIRE_DATE } from "../config/env.js";

const authRouter = Router();

// ----------------- Sign-up -----------------
authRouter.post("/sign-up", async (req, res) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (password.length < 8)
      return res.status(400).json({ message: "Password must be at least 8 characters" });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ full_name, email, password: hashedPassword });
    await newUser.save();

    const { password: _, ...userData } = newUser.toObject();
    res.status(201).json({ message: "User registered successfully", user: userData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ----------------- Sign-in -----------------
authRouter.post("/sign-in", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // Sign JWT using HS256
    const token = jwt.sign(
      { id: user._id },
      ACCESS_TOKEN_PRIVATE_KEY,
      { algorithm: "HS256", expiresIn: ACCESS_TOKEN_EXPIRE_DATE }
    );

    // Set cookie and return token
    res.cookie("access_token", token, { httpOnly: true, maxAge: 15 * 60 * 1000 });
    res.json({ message: "Logged in successfully", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ----------------- Protected /users route -----------------
authRouter.get("/users", authenticateAccessToken, async (req, res) => {
  try {
    const users = await User.find({}, "-password"); // exclude passwords
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default authRouter;