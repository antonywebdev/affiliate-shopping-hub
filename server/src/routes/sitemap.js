
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

const BASE_URL = "https://affiliate-shopping-hub.vercel.app";

router.get("/sitemap.xml", async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .select("slug updatedAt")
      .lean();

    const staticUrls = [
      { url: "/", priority: "1.0" },
      { url: "/products", priority: "0.9" },
      { url: "/categories", priority: "0.8" },
      { url: "/about", priority: "0.5" },
      { url: "/contact", priority: "0.5" }
    ];

    const productUrls = products
      .filter(product => product.slug)
      .map(product => ({
        url: `/products/${product.slug}`,
        lastmod: product.updatedAt
          ? new Date(product.updatedAt).toISOString()
          : null,
        priority: "0.8"
      }));

    const allUrls = [...staticUrls, ...productUrls];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(item => `
  <url>
    <loc>${BASE_URL}${item.url}</loc>
    ${item.lastmod ? `<lastmod>${item.lastmod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>${item.priority}</priority>
  </url>`).join("")}
</urlset>`;

    res.set("Content-Type", "application/xml");
    res.send(xml);

  } catch (error) {
    console.error("Sitemap generation error:", error);
    res.status(500).send("Unable to generate sitemap");
  }
});

module.exports = router;
