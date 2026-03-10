import express from "express";
import dotenv from "dotenv";
dotenv.config(); // <-- load .env variables first
console.log("PORT:", process.env.PORT);
console.log("MONGODB_URI:", process.env.MONGODB_URI);

import { PORT } from "./config/env.js"; // make sure this reads process.env.PORT
import connectToDatabase from "./database/mongodb.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import cookieParser from "cookie-parser";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.url);
  next();
});

// Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);

// Error handling
app.use(errorMiddleware);

// Connect to DB first, then start server
connectToDatabase()
  .then(() => {
    app.listen(PORT || 5500, () => {
      console.log(`Server is listening on port ${PORT || 5500}`);
    });
  })
  .catch(err => {
    console.error("Failed to connect to database:", err);
  });