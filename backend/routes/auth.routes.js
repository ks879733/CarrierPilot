import {
  generateAccessToken,
  generateRefreshToken
} from "../utils/token.js";

import authMiddleware from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import loginLimiter from "../middleware/ratelimit.middleware.js"
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken"
import Joi from "joi";
import User from "../model/user.models.js";

import express from "express"
const router = express.Router()

//Validation
const registerSchema = Joi.object({
  fullName: Joi.string()
    .trim()
    .min(3)
    .max(50)
    .required(),

  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required(),

  password: Joi.string()
    .min(8)
    .max(128)
    .required(),

  phone: Joi.string()
    .pattern(/^[0-9]{10,15}$/)
    .required()
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required(),

  password: Joi.string()
    .min(8)
    .max(128)
    .required()
});



router.post("/register", validate(registerSchema) ,async (req, res) => {
  try {
    const { fullName, email, password, phone } = req.body;

    // Check required fields
    if (!fullName || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      phone,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already registered"
    });
  }

  console.error("Registration Error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error"
  });
  }
});

// Login User
router.post("/login", loginLimiter, validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id);

    const refreshToken = generateRefreshToken(user._id);

    // Hash refresh token
    const refreshTokenHash = await bcrypt.hash(
      refreshToken,
      12
    );

    // Save refresh token hash
    user.refreshTokenHash = refreshTokenHash;

    await user.save();

    // Cookie options
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/"
};

    // Access token cookie
    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000
    });

    // Refresh token cookie
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone
      }
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

router.post("/refresh", async(req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken

    if(!refreshToken) {
      return res.status(401).json({
        message: "refresh token not found"
      })
    }

    let decoded;
    try {
      decoded = jwt.verify(
        refreshToken, process.env.REFRESH_TOKEN_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token"
      });
    }
    // console.log(decoded)
    const user = await User.findById(decoded.id).select("+refreshTokenHash")

    if(!user || !user.refreshTokenHash || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid seeesion"
      })
    }

    const isTokenVerify = await bcrypt.compare(refreshToken, user.refreshTokenHash);

    if(!isTokenVerify) {
      return res.status(401).json({
        success: false,
        message: "Refresh token mismatch"
      });
    }

    const newAccessToken = generateAccessToken(user._id)
    const newRefreshToken = generateRefreshToken(user._id)

    const newRefreshHashToken = await bcrypt.hash(
      newRefreshToken,
      12
    );

    user.refreshTokenHash = newRefreshHashToken

    await user.save()

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/"
    };

    res.cookie("accessToken", newAccessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000
    })

     res.cookie("refreshToken", newRefreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully"
    })
  } catch (error) {
    console.error("Refresh Token Error:", error);

    return res.status(500).json({
      success: false,
      message: error.array()
    });
  }
})


// Get Current Logged-in User


router.post("/logout", authMiddleware, async(req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $unset: {
        refreshTokenHash: 1
      }
    });

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/"
};

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout succcessfully"
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
});

export default router