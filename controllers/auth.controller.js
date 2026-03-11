import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_EXPIRE_DATE,
  ACCESS_TOKEN_PRIVATE_KEY,
  REFRESH_TOKEN_EXPIRE_DATE,
  REFRESH_TOKEN_PRIVATE_KEY,
  REFRESH_TOKEN_PUBLIC_KEY,
} from "../config/env.js";
import RefreshToken from "../models/refresh_token.model.js";
import FailedLogin from "../models/failed_login.model.js";
export const signUp = async (req, res, next) => {
  try {
    const { full_name, email, password } = req.body;
    if (!full_name || !email || !password) {
      const error = new Error("ful_name,email,password required");
      error.statusCode = 400;
      throw error;
    }
    const emailExist = await User.findOne({ email });
    if (emailExist) {
      const error = new Error("User already exist");
      error.statusCode = 409;
      throw error;
    }
    if (password.length < 8) {
      const error = new Error("Not strong password");
      error.statusCode = 409;
      throw error;
    }
    const hashed_passowrd = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      full_name,
      email,
      password: hashed_passowrd,
    });
    const access_token = jwt.sign(
      { user_id: newUser._id },
      ACCESS_TOKEN_PRIVATE_KEY,
      {
        algorithm: "RS256",
        expiresIn: ACCESS_TOKEN_EXPIRE_DATE,
      },
    );
    const refresh_token = jwt.sign(
      { user_id: newUser._id },
      REFRESH_TOKEN_PRIVATE_KEY,
      {
        algorithm: "RS256",
        expiresIn: REFRESH_TOKEN_EXPIRE_DATE,
      },
    );
    res.cookie("access_token", access_token, {
      maxAge: 60000 * 15,
      sameSite: "lax",
      httpOnly: true,
      secure: false,
    });
    res.cookie("refresh_token", refresh_token, {
      maxAge: 60000 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
      secure: false,
    });
    const hashed_refresh_token = crypto
      .createHash("sha256")
      .update(refresh_token)
      .digest("hex");
    let expires_at = new Date();
    expires_at.setDate(expires_at.getDate() + 90);
    await RefreshToken.create({
      user_id: newUser._id,
      refresh_token:hashed_refresh_token,
      expires_at,
    });
    const newUserObj = newUser.toObject();
    delete newUserObj.password;
    res.status(201).json({
      success: true,
      data: {
        user: newUserObj,
        access_token,
        refresh_token
      },
    });
  } catch (err) {
    next(err);
  }
};

export const signIn = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const error = new Error("ful_name,email,password required");
      error.statusCode = 400;
      throw error;
    }

    // Check for failed login attempts
    const failedLogin = await FailedLogin.findOne({ email });
    if (failedLogin) {
      // Check if user is locked
      if (failedLogin.locked_until && failedLogin.locked_until > new Date()) {
        const error = new Error("Account is locked. Please try again later.");
        error.statusCode = 423; // Locked
        throw error;
      }
      // Reset if lock period has expired
      if (failedLogin.locked_until && failedLogin.locked_until <= new Date()) {
        await FailedLogin.deleteOne({ email });
      }
    }

    const user = await User.findOne({ email });
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      // Track failed login attempt
      const existingAttempt = await FailedLogin.findOne({ email });
      if (existingAttempt) {
        const newAttempts = existingAttempt.attempts + 1;
        if (newAttempts >= 5) {
          // Lock the account for 10 minutes
          const lockedUntil = new Date();
          lockedUntil.setMinutes(lockedUntil.getMinutes() + 10);
          await FailedLogin.updateOne(
            { email },
            { attempts: newAttempts, locked_until: lockedUntil }
          );
          const error = new Error("Too many failed attempts. Account locked for 10 minutes.");
          error.statusCode = 423;
          throw error;
        } else {
          await FailedLogin.updateOne(
            { email },
            { attempts: newAttempts }
          );
        }
      } else {
        await FailedLogin.create({
          email,
          attempts: 1,
          locked_until: null,
        });
      }
      const error = new Error("Invalid credential");
      error.statusCode = 401;
      throw error;
    }

    // Clear failed login attempts on successful login
    if (failedLogin) {
      await FailedLogin.deleteOne({ email });
    }

    const access_token = jwt.sign(
      { user_id: user._id },
      ACCESS_TOKEN_PRIVATE_KEY,
      {
        algorithm: "RS256",
        expiresIn: ACCESS_TOKEN_EXPIRE_DATE,
      },
    );
    const refresh_token = jwt.sign(
      { user_id: user._id },
      REFRESH_TOKEN_PRIVATE_KEY,
      {
        algorithm: "RS256",
        expiresIn: REFRESH_TOKEN_EXPIRE_DATE,
      },
    );
    res.cookie("access_token", access_token, {
      maxAge: 60000 * 15,
      sameSite: "lax",
      httpOnly: true,
      secure: false,
    });
    res.cookie("refresh_token", refresh_token, {
      maxAge: 60000 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
      secure: false,
    });
    let expires_at = new Date();
    expires_at.setDate(expires_at.getDate() + 90);
    const hashed_refresh_token = crypto.createHash("sha256").update(refresh_token).digest("hex")
    await RefreshToken.create({
      user_id: user._id,
      refresh_token:hashed_refresh_token,
      expires_at,
    });
    const userObject = user.toObject();
    delete userObject.password
    res.status(200).json({
      sucess: true,
      data: {
        user:userObject,
        access_token,
        refresh_token,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const refresh_token = req.cookies?.refresh_token;
    if(!refresh_token){
      const error = new Error("Refresh token missing");
      error.statusCode = 401;
      throw error
    }
    
    const hashed_refresh_token = crypto.createHash("sha256").update(refresh_token).digest("hex");
    const db_refresh_token = await RefreshToken.findOne({refresh_token:hashed_refresh_token});
    if(!db_refresh_token){
      const error = new Error("Unauthorized");
      error.statusCode = 401
      throw error;
    }
    const decoded = jwt.verify(refresh_token,REFRESH_TOKEN_PUBLIC_KEY);
    const access_token = jwt.sign({user_id:decoded.user_id},ACCESS_TOKEN_PRIVATE_KEY,{
      expiresIn:ACCESS_TOKEN_EXPIRE_DATE,
      algorithm:"RS256"
    })
    res.cookie("access_token",access_token,{
      maxAge:60000 * 15,
      httpOnly:true,
      secure:false,
      sameSite:"lax"
    })
    res.status(201).json({success:true,data:{
      access_token
    }})
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refresh_token = req.cookies?.refresh_token;

    if (refresh_token) {
      const hashed_refresh_token = crypto
        .createHash("sha256")
        .update(refresh_token)
        .digest("hex");

      await RefreshToken.deleteOne({ refresh_token: hashed_refresh_token });
    }

    res.clearCookie("access_token", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });
    res.clearCookie("refresh_token", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
};
