
//Create role middleware
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // Check whether user is logged in
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Check whether user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this resource",
      });
    }

    // Allow request to continue
    next();
  };
};