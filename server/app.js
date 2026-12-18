const express = require("express");
const path = require("path");
const cors = require("cors");

/* Builds the Express app. No side effects: the router can be mounted anywhere,
   and index.js is the only place that listens. */
function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  /* Standalone mount. When the shared API service mounts the same router itself,
     this line is simply unused (the service owns its own prefix). */
  app.use("/api/safar", require("./routes"));

  /* Static frontend at the repo root (the live demo is served from the repo root by GitHub Pages). */
  app.use(express.static(path.join(__dirname, "..")));
  app.get("/api", (req, res) => res.json({ service: "safar", endpoints: "/api/safar/*" }));
  return app;
}

module.exports = { createApp, app: createApp() };
