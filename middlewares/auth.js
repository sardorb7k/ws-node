// ensure user is authenticated
function ensureAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  return res.redirect("/login");
}

// role-based middleware
function ensureRole(role) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) return res.redirect("/login");
    const userRole = req.session.user.role;
    if (userRole === role || userRole === "admin") return next();
    return res.status(403).send("Forbidden");
  };
}
module.exports = { ensureAuth, ensureRole };
