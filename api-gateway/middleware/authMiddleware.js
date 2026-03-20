const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {

  const authHeader =
    req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({
      message: "Token Missing"
    });

  const token =
    authHeader.split(" ")[1];

  try {

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // ✅ Attach user globally
    req.headers["x-user-id"] =
      decoded.userId;

    next();

  } catch (err) {

    return res.status(401).json({
      message: "Invalid Token"
    });
  }
};