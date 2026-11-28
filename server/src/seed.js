require("dotenv").config();
const connect = require("./config/database");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const slugify = require("slugify");
(async () => {
    await connect();
    const email = process.env.ADMIN_EMAIL || "admin@example.com",
        password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
    if (!(await User.findOne({ email })))
        await User.create({ email, password, name: "Hub Admin" });
    const samples = [
        ["Electronics", "electronics"],
        ["Home & Living", "home-living"],
        ["Fashion", "fashion"],
        ["Fitness", "fitness"],
    ];
    for (const [name, slug] of samples)
        await Category.updateOne(
            { slug },
            { $setOnInsert: { name, slug } },
            { upsert: true },
        );
    const cats = await Category.find({});
    if ((await Product.countDocuments()) === 0) {
        for (const [i, c] of cats.entries())
            await Product.create({
                name: [
                    "Wireless Noise-Cancelling Headphones",
                    "Minimal Desk Lamp",
                    "Everyday Canvas Backpack",
                    "Adjustable Dumbbell Set",
                ][i],
                slug: slugify(
                    [
                        "Wireless Noise-Cancelling Headphones",
                        "Minimal Desk Lamp",
                        "Everyday Canvas Backpack",
                        "Adjustable Dumbbell Set",
                    ][i],
                    { lower: true, strict: true },
                ),
                description:
                    "A thoughtfully selected product pick. Review the details and current offer at the retailer.",
                brand: "Featured pick",
                category: c._id,
                image: [
                    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
                    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",
                    "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
                    "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900",
                ][i],
                price: [4999, 1899, 2499, 7999][i],
                salePrice: null,
                affiliateUrl: "https://example.com/",
                featured: i < 3,
                tags: ["editor-pick"],
            });
    }
    console.log("Seed complete. Admin:", email);
    process.exit(0);
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
