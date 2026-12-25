// Small in-memory limiter against password guessing and runaway AI spending.
const rateLimit = ({ max, windowMs }) => {
    const hits = new Map();
    return (req, res, next) => {
        const now = Date.now();
        const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
        if (recent.length >= max) return res.status(429).json({ message: "Too many requests. Wait a minute and retry." });
        hits.set(req.ip, [...recent, now]);
        next();
    };
};

module.exports = { rateLimit };
