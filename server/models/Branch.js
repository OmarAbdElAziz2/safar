const { Schema, model } = require("mongoose");
module.exports = model("Branch", new Schema({
  id: { type: String, required: true, unique: true },
  city: String, name: String, address: String, phone: String, hours: String, map: String
}, { timestamps: true }));
