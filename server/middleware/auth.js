const jwt = require("jsonwebtoken");
const SECRET = () => process.env.JWT_SECRET || "safar-dev-secret-change-me";

const sign = (user) => jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name }, SECRET(), { expiresIn: "7d" });

function readToken(req) {
  const h = req.headers.authorization || "";
  return h.startsWith("Bearer ") ? h.slice(7) : null;
}

function auth(required) {
  return (req, res, next) => {
    const t = readToken(req);
    if (!t) { if (required) return res.status(401).json({ error: "unauthorized" }); return next(); }
    try { req.user = jwt.verify(t, SECRET()); next(); }
    catch (e) { return res.status(401).json({ error: "invalid token" }); }
  };
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== "admin") return res.status(403).json({ error: "admin only" });
  next();
}

module.exports = { sign, auth, adminOnly };
