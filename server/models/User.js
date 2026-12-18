const { Schema, model } = require("mongoose");
const bcrypt = require("bcryptjs");
const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["customer", "admin"], default: "customer" },
  phone: { type: String, default: "" },
  city: { type: String, default: "" },
  address: { type: String, default: "" }
}, { timestamps: true });
UserSchema.methods.checkPassword = function (plain) { return bcrypt.compare(plain, this.passwordHash); };
UserSchema.statics.hash = function (plain) { return bcrypt.hash(plain, 10); };
module.exports = model("User", UserSchema);
