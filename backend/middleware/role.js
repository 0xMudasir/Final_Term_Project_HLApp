/**
 * Role-based access guard. Use after the `protect` middleware.
 *
 * Example: router.post('/', protect, authorize('admin'), createDoctor)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied: requires role [${allowedRoles.join(', ')}]`,
      });
    }

    next();
  };
};

module.exports = { authorize };
