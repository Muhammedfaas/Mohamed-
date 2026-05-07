const checkRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.userRole}`
      });
    }

    next();
  };
};

const isAdmin = checkRole('Admin');
const isReception = checkRole('Admin', 'Reception');
const isDoctor = checkRole('Admin', 'Doctor');
const isMedicalStaff = checkRole('Admin', 'Doctor', 'Reception');

module.exports = {
  checkRole,
  isAdmin,
  isReception,
  isDoctor,
  isMedicalStaff
};
