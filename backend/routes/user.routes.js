import User from "../model/user.models.js"
import Joi from "joi"
import authMiddleware from "../middleware/auth.middleware.js";

import express from "express"
const router = express.Router()

const updateProfileSchema = Joi.object({
    fullName: Joi.string().trim().min(3).max(50),
    phone: Joi.string().pattern(/^[0-9]{10,15}$/),
    bio: Joi.string().max(500).allow(""),
    location: Joi.string().max(100).allow("")
}).min(1);

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
    return res.status(200).json({
      success: true,
      message: "User fetched successfully",

      user: {
        id: user._id, 
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        profile: user.profile,
        createdAt: user.createdA
      }
    });

  } catch (error) {
    // console.error("Get User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile"
    });
  }
});

router.patch("/profile", authMiddleware, async(req, res) => {
  const { error, value } = updateProfileSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

if (error) {
    return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.details.map(err => err.message)
    });
}
  try {
    const { fullName, phone, bio, location } = value;

        const updateData = {};

        if (fullName !== undefined) {
            updateData.fullName = fullName.trim();
        }

        if (phone !== undefined) {
            updateData.phone = phone.trim();
        }

        if (bio !== undefined) {
            updateData["profile.bio"] = bio;
        }

        if (location !== undefined) {
            updateData["profile.location"] = location;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No fields provided for update"
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
          req.user._id,
          {$set :updateData},
          {
            returnDocument: true
          }
        );

        return res.status(200).json({
          success: true,
          messagge: "Profile update successfully",
          user: {
            id: updatedUser._id,
            fullName: updatedUser.fullName,
            email: updatedUser.email,
            phone: updatedUser.phone,
            profile: updatedUser.profile
          }
        })
  } catch (error) {
     return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
  }
});

export default router