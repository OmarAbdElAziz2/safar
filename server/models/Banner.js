const { Schema, model } = require("mongoose");
module.exports = model("Banner", new Schema({
  key: { type: String, required: true, unique: true },
  title: String, subtitle: String, cta: String, href: String, image: String,
  theme: { type: String, default: "dark" }
}, { timestamps: true }));
