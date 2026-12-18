/* Runs the full stack locally with no external MongoDB:
   npm run local  →  in-memory MongoDB + Express on http://localhost:4000 */
const { MongoMemoryServer } = require("mongodb-memory-server");
(async () => {
  const mongo = await MongoMemoryServer.create({ instance: { port: 27017, dbName: "safar" } });
  process.env.MONGODB_URI = mongo.getUri();
  process.env.DB_NAME = "safar";
  console.log("[local] mongo at", mongo.getUri());
  const { connect } = require("../server/db");
  await connect();
  const { execFileSync } = require("child_process");
  try { execFileSync(process.execPath, ["server/seed.js"], { stdio: "inherit", env: process.env }); } catch (e) {}
  const { createApp } = require("../server/app");
  const port = process.env.PORT || 4000;
  createApp().listen(port, () => console.log("[local] site on http://localhost:" + port));
})();
