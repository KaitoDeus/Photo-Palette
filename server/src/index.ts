import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./prisma.js";
import { cleanupExpiredShares, ensureUploadDir } from "./services/shareStorage.js";

const app = createApp();

ensureUploadDir()
  .then(() => cleanupExpiredShares())
  .catch((err) => console.warn("[shareStorage] init warning:", err));

const cleanupTimer = setInterval(() => {
  cleanupExpiredShares().catch((err) =>
    console.warn("[shareStorage] cleanup warning:", err),
  );
}, 30 * 60 * 1000);
cleanupTimer.unref();

const server = app.listen(env.PORT, () => {
  console.log(`Photo Palette Season 2 API running at http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  clearInterval(cleanupTimer);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

export default app;
