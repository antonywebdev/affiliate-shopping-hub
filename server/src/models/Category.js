const mongoose = require("mongoose");
const schema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
            maxlength: 60,
        },
        slug: { type: String, required: true, unique: true },
        description: { type: String, maxlength: 500 },
        image: { type: String, default: "" },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
);
module.exports = mongoose.model("Category", schema);
