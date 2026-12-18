const mongoose = require("mongoose");

async function connect(uri, name) {
  const url = uri || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const dbName = name || process.env.DB_NAME || "safar";
  mongoose.set("strictQuery", true);
  await mongoose.connect(url, { dbName, serverSelectionTimeoutMS: 12000 });
  return mongoose.connection;
}

module.exports = { connect, mongoose };
