import app from "./app.js";
import { ensureDbInitialized, getDbMode } from "./db.js";

const port = Number(process.env.PORT || 3001);

ensureDbInitialized()
  .then(() => {
    app.listen(port, () => {
      console.log(`[anivest] API running on http://localhost:${port} (db: ${getDbMode()})`);
    });
  })
  .catch((err) => {
    console.error("[anivest] Failed to start API", err);
    process.exit(1);
  });
