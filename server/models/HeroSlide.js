const { Schema, model } = require("mongoose");
module.exports = model("HeroSlide", new Schema({
  id: String, title: String, subtitle: String, text: String, cta: String, href: String,
  image: String, align: { type: String, default: "right" }, order: { type: Number, default: 0 }
}, { timestamps: true }));
