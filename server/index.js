require("dotenv").config();
const { createApp } = require("./app");
const { connect } = require("./db");

async function main() {
  await connect();
  console.log("[safar] mongo connected:", process.env.DB_NAME || "safar");
  const app = createApp();
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`[safar] http://localhost:${port}`));
}

/* Only start a server when this file is executed directly. When the router is
   required by another service, nothing here runs. */
if (require.main === module) {
  main().catch((e) => { console.error("[safar] boot failed:", e.message); process.exit(1); });
}

module.exports = require("./app");
