const r = require("express").Router();
const { auth, admin } = require("../middleware/auth");
const validate = require("../middleware/validate");
const p = require("../controllers/products"),
    c = require("../controllers/categories"),
    a = require("../controllers/auth"),
    k = require("../controllers/clicks"),
    d = require("../controllers/admin");
r.get("/health", (req, res) =>
    res.json({
        success: true,
        message: "Affiliate Shopping Hub API is healthy",
    }),
);
r.post("/auth/login", a.login);
r.get("/auth/me", auth, a.me);
r.get("/products", p.list);
r.get("/products/featured", p.featured);
r.get("/products/:slug", p.get);
r.get("/categories", c.list);
r.get("/track/:id", k.track);
r.post("/products", auth, admin, validate.product, p.create);
r.put("/products/:id", auth, admin, validate.product, p.update);
r.delete("/products/:id", auth, admin, p.remove);
r.post("/categories", auth, admin, validate.category, c.create);
r.put("/categories/:id", auth, admin, validate.category, c.update);
r.delete("/categories/:id", auth, admin, c.remove);
r.get("/admin/dashboard", auth, admin, d.dashboard);
r.get("/admin/clicks", auth, admin, k.stats);
module.exports = r;
