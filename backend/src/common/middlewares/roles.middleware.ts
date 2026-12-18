const { AppError } = require("../errors/app-error");

function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required", "Unauthorized"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "You do not have permission to perform this action", "Forbidden")
      );
    }

    return next();
  };
}

module.exports = { authorizeRoles };
