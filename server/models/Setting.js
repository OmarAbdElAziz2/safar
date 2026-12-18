const { Schema, model } = require("mongoose");
module.exports = model("Setting", new Schema({
  key: { type: String, required: true, unique: true },
  data: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true }));
