/* One switch for the whole site.
   Leave API_BASE empty to run the demo entirely on the seeded module (window.SAFAR_SEED).
   Set it to the live API origin, e.g. "https://api.example.com", and every read and write
   goes to `${API_BASE}/api/safar/...`. If a request fails, the site falls back to seed data
   so the demo never goes down. */
window.API_BASE = "";
window.API_MOUNT = "safar";
