const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const schema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: { type: String, required: true, select: false, minlength: 8 },
        name: { type: String, trim: true, default: "Administrator" },
        role: { type: String, enum: ["admin"], default: "admin" },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
);
schema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});
schema.methods.comparePassword = function (v) {
    return bcrypt.compare(v, this.password);
};
module.exports = mongoose.model("User", schema);
