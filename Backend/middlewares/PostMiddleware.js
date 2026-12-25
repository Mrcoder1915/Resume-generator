const checkRole = (roles = []) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.Role)) {
        return res.status(403).json({ message: "You are not allowed to do that." });
    }
    next();
};

module.exports = { checkRole };
