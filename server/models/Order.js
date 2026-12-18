const { Schema, model } = require("mongoose");
const OrderItem = new Schema({ slug: String, name: String, price: Number, qty: Number, image: String }, { _id: false });
const OrderSchema = new Schema({
  code: { type: String, required: true, unique: true, index: true },
  customer: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    city: { type: String, default: "" },
    address: { type: String, required: true },
    postal: { type: String, default: "" }
  },
  items: { type: [OrderItem], default: [] },
  subtotal: { type: Number, required: true },
  shipping: { type: Number, default: 0 },
  total: { type: Number, required: true },
  payment: { type: String, enum: ["online", "cod"], default: "online" },
  note: { type: String, default: "" },
  status: { type: String, enum: ["pending", "confirmed", "shipped", "delivered", "canceled"], default: "pending", index: true }
}, { timestamps: true });
module.exports = model("Order", OrderSchema);
