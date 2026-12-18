const { Schema, model } = require("mongoose");
const ProductSchema = new Schema({
  slug: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  subtitle: { type: String, default: "" },
  description: { type: String, default: "" },
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true },
  oldPrice: { type: Number, default: null },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  image: { type: String, default: "" },
  origin: { type: String, default: "" },
  weight: { type: String, default: "" },
  stock: { type: Number, default: 0 },
  sold: { type: Number, default: 0 },
  featured: { type: Boolean, default: false, index: true },
  tags: { type: [String], default: [] }
}, { timestamps: true });
ProductSchema.virtual("discountPercent").get(function () {
  return this.oldPrice && this.oldPrice > this.price ? Math.round((1 - this.price / this.oldPrice) * 100) : 0;
});
ProductSchema.set("toJSON", { virtuals: true });
module.exports = model("Product", ProductSchema);
