// Express 4 does not catch rejected promises by itself.
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

module.exports = { asyncRoute };
