require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connect = require("./config/database");
const routes = require("./routes");
const errors = require("./middleware/errors");
const Product = require("./models/Product");
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
const origins = (process.env.CLIENT_URL || "https://affiliate-shopping-jbvmft18w-affiliate-shopping-hub.vercel.app")
// const origins = (process.env.CLIENT_URL || "http://localhost:4200")


    .split(",")
    .map((x) => x.trim());
app.use(
    cors({
        origin: (origin, cb) =>
            !origin || origins.includes(origin)
                ? cb(null, true)
                : cb(new Error("CORS origin not allowed")),
        credentials: true,
    }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cors({
    origin: [
        'http://localhost:4200',
        'https://affiliate-shopping-jbvmft18w-affiliate-shopping-hub.vercel.app',
        'http://127.0.0.1:4200',
        'mongodb+srv://antonywebdevelopment_db_user:qameQh9PNtpNJ9Gf@cluster0.yfhyfiv.mongodb.net/'
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(
    "/api",
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 300,
        standardHeaders: true,
        legacyHeaders: false,
    }),
);
app.use("/api", routes);
app.get("/robots.txt", (req, res) =>
    res
        .type("text/plain")
        .send(
            "User-agent: *\nAllow: /\nSitemap: " +
                // (process.env.SITE_URL || "http://localhost:4200") +
                (process.env.SITE_URL || "https://affiliate-shopping-jbvmft18w-affiliate-shopping-hub.vercel.app") +
                "/sitemap.xml",
        ),
);
app.get("/sitemap.xml", async (req, res, next) => {
    try {
        const ps = await Product.find({ isActive: true })
            .select("slug updatedAt")
            .lean();
        // const base = (process.env.SITE_URL || "http://localhost:4200").replace(
        //     /\/$/,
        //     "",
        // );
         const base = (process.env.SITE_URL || "https://affiliate-shopping-jbvmft18w-affiliate-shopping-hub.vercel.app").replace(
            /\/$/,
            "",
        );
        const urls = ps
            .map(
                (p) =>
                    `<url><loc>${base}/products/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`,
            )
            .join("");
        res.type("application/xml").send(
            `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${base}/</loc></url>${urls}</urlset>`,
        );
    } catch (e) {
        next(e);
    }
});
app.use((req, res) =>
    res.status(404).json({ success: false, message: "Route not found" }),
);
app.use(errors);
const port = process.env.PORT || 5000;
if (require.main === module)
    connect()
        .then(() =>
            app.listen(port,'0.0.0.0', () => console.log(`API listening on ${port}`)),
        )
        .catch((e) => {
            console.error(e);
            process.exit(1);
        });
module.exports = app;
