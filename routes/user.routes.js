import {Router} from "express"
import { getUser, getAllUsers } from "../controllers/user.controller.js";
import { authenticateAccessToken } from "../middlewares/authenticate.middleware.js";
const userRouter = Router();

userRouter.get("/me",authenticateAccessToken, getUser)
userRouter.get("/",authenticateAccessToken, getAllUsers)

export default userRouter;