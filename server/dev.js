import app from "./app.js";
import { ensureDbInitialized, getDbMode } from "./db.js";

const PORT = Number(process.env.API_PORT || 3001);

ensureDbInitialized()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[anivest-api] listening on http://localhost:${PORT} (db=${getDbMode()})`);
    });
  })
  .catch((err) => {
    console.error("[anivest-api] failed to initialize database:", err);
    process.exit(1);
  });
