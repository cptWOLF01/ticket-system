
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import { redis } from "./config/redis.js";

// Start application
const startServer = async () => {
  try {
    // Connect PostgreSQL
    await connectDatabase();

    // Wait for Redis connection
    await redis.ping();
    console.log("Redis connected successfully");

    // Start Express server
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);

    await redis.quit().catch(() => {});
    process.exit(1);
  }
};

startServer();
