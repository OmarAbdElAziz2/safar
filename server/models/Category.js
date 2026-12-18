const { Schema, model } = require("mongoose");
const CategorySchema = new Schema({
  slug: { type: String, required: true, index: true },
  name: { type: String, required: true },
  group: { type: String, enum: ["primary", "popular"], default: "primary" },
  order: { type: Number, default: 0 },
  image: { type: String, default: "" }
}, { timestamps: true });
CategorySchema.index({ slug: 1, group: 1 }, { unique: true });
module.exports = model("Category", CategorySchema);
