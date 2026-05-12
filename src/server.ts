import dotenv from "dotenv";
dotenv.config();

import { PORT } from "@configs/env";
import { connectToDB, connectToRedis } from "@db/connection";
import app from "./app";

const startServer = async () => {
  try {
    await connectToDB();
    await connectToRedis();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
