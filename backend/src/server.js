import http from "http";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { initSocket } from "./socket/setupSocket.js";

const bootstrap = async () => {
  await connectDB();

  const httpServer = http.createServer();
  const io = initSocket(httpServer);
  const app = createApp(io);

  httpServer.removeAllListeners("request");
  httpServer.on("request", app);

  httpServer.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`GarageHub backend running on port ${env.port}`);
  });
};

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", err);
  process.exit(1);
});
