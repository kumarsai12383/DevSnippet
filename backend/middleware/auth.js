const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  const authorization = req.get("authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret === "your_jwt_secret_key_here") {
      return res.status(500).json({ message: "JWT_SECRET is not configured." });
    }

    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select(
      "_id name email aiCredits",
    );
    if (!user)
      return res.status(401).json({ message: "Session is no longer valid." });
    req.user = user;
    return next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return res
        .status(401)
        .json({ message: "Session is invalid or expired." });
    }
    return next(error);
  }
}

module.exports = requireAuth;
