import { app } from "./app.js";
import { prisma } from "./config/database.js";
import { environment } from "./config/environment.js";

const server = app.listen(environment.PORT, () => {
  console.info(`SafeHer API listening on port ${environment.PORT}`);
});

function shutDown(signal: string): void {
  console.info(`${signal} received; closing the HTTP server.`);
  server.close((error) => {
    if (error) {
      console.error("HTTP server shutdown failed:", error.name);
      process.exitCode = 1;
    }
    void prisma.$disconnect();
  });
}

process.once("SIGINT", () => shutDown("SIGINT"));
process.once("SIGTERM", () => shutDown("SIGTERM"));
