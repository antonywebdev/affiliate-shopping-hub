const jwt = require("jsonwebtoken");
const User = require("../models/User");
exports.auth = async (req, res, next) => {
    try {
        const h = req.headers.authorization || "";
        if (!h.startsWith("Bearer "))
            return res
                .status(401)
                .json({ success: false, message: "Authentication required" });
        // const d = jwt.verify(h.slice(7), process.env.JWT_SECRET); // Need to fix why getting undefined for process.env.JWT_SECRET
        const d = jwt.verify(h.slice(7), "CatsAreRuleTheWorldInMyDreams");
        const u = await User.findById(d.id);
        if (!u || !u.isActive)
            return res
                .status(401)
                .json({ success: false, message: "Account unavailable" });
        req.user = u;
        next();
    } catch (e) {
        return res
            .status(401)
            .json({ success: false, message: "Invalid or expired token" });
    }
};
exports.admin = (req, res, next) =>
    req.user?.role === "admin"
        ? next()
        : res
              .status(403)
              .json({ success: false, message: "Admin access required" });
