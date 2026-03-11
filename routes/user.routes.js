import { Router } from "express";
import { getUser } from "../controllers/user.controller.js";
import { authenticateAccessToken } from "../middlewares/authenticate.middleware.js";
import User from "../models/user.model.js"; 

const userRouter = Router();

userRouter.get("/me", authenticateAccessToken, getUser);


userRouter.get("/users", authenticateAccessToken, async (req, res) => {
  try {
    const users = await User.find();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default userRouter;