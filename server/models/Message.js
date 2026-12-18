const { Schema, model } = require("mongoose");
module.exports = model("Message", new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, default: "" },
  subject: { type: String, default: "" },
  body: { type: String, required: true },
  status: { type: String, enum: ["new", "read"], default: "new", index: true }
}, { timestamps: true }));
