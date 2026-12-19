const { env, validateEnv } = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const appModule = require("./app");
const createApp =
  typeof appModule === "function" ? appModule.createApp : appModule.createApp;

const startServer = async () => {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(
        `[Server] Vethathiri Yoga Centre API running on port ${env.port} (${env.nodeEnv})`
      );
    });

    const shutdown = async (signal) => {
      console.log(`[Server] ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("[Startup Error]", error.message);
    process.exit(1);
  }
};

startServer();
