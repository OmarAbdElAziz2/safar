const { Schema, model } = require("mongoose");
module.exports = model("Review", new Schema({
  id: String, name: String, city: String, rating: Number, date: String, text: String
}, { timestamps: true }));
