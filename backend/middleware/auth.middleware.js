import jwt from "jsonwebtoken"
import User from "../model/user.models.js"

const authMiddleware = async(req, res, next) => {
  try {
    const accessToken = req.cookies.accessToken

    if(!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Access token not found, Please refresh the page"
      })
    }

    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET
    )

    const user = await User.findById(decoded.id);
    if(!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or account inactive"
      });
    }

    req.user = user;

    next();

  } catch (error) {
     if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Access token expired"
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid access token"
    });
  
  }
}

export default authMiddleware