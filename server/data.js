/* Loads the same seed module the static frontend falls back to, so the database
   and the demo never drift apart. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const file = path.join(__dirname, "..", "public", "js", "seed.js");
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(file, "utf8"), sandbox, { filename: "seed.js" });
module.exports = sandbox.window.SAFAR_SEED;
