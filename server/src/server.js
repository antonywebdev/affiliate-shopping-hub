require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connect = require("./config/database");
const routes = require("./routes");
const sitemapRoutes = require("./routes/sitemap");
const errors = require("./middleware/errors");
const Product = require("./models/Product");
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
// Security
app.use(helmet());
app.use("/", sitemapRoutes);

// CORS configuration - SINGLE middleware
const allowedOrigins = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
    "https://affiliate-shopping-hub.vercel.app",
    ...(process.env.CLIENT_URL || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    "https://affiliate-shopping-hub.vercel.app",
    "https://affiliate-shopping-hub.vercel.app"
];
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            console.error("Blocked CORS origin:", origin);
            return callback(new Error("CORS origin not allowed"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);

// Request body
app.use(express.json({ limit: "1mb" }));

// Rate limiting
app.use(
    "/api",
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 300,
        standardHeaders: true,
        legacyHeaders: false,
    })
);

// API routes
app.use("/api", routes);

// Robots.txt
app.get("/robots.txt", (req, res) => {
    const siteUrl =
        process.env.SITE_URL ||
        "https://affiliate-shopping-hub.vercel.app";

    res.type("text/plain").send(
        `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml`
    );
});

// Sitemap
app.get("/sitemap.xml", async (req, res, next) => {
    try {
        const ps = await Product.find({ isActive: true })
            .select("slug updatedAt")
            .lean();

        const base = (
            process.env.SITE_URL ||
            "https://affiliate-shopping-hub.vercel.app"
        ).replace(/\/$/, "");

        const urls = ps
            .map(
                (p) =>
                    `<url><loc>${base}/products/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`
            )
            .join("");

        res.type("application/xml").send(
            `<?xml version="1.0" encoding="UTF-8"?>
            <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
            <url><loc>${base}/</loc></url>
            ${urls}
            </urlset>`
        );
    } catch (e) {
        next(e);
    }
});

// 404 handler
app.use((req, res) =>
    res.status(404).json({
        success: false,
        message: "Route not found",
    })
);

// Error handler
app.use(errors);

// Server
const port = process.env.PORT || 5000;

if (require.main === module) {
    connect()
        .then(() => {
            app.listen(port, "0.0.0.0", () => {
                console.log(`API listening on ${port}`);
                console.log("Allowed CORS origins:", allowedOrigins);
            });
        })
        .catch((e) => {
            console.error(e);
            process.exit(1);
        });
}

module.exports = app;
