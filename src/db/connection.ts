import { AppConfigs } from "@configs/env";
import mongoose from "mongoose";
import { createClient, type RedisClientType } from "redis";

export let redisClient: RedisClientType;

export const connectToDB = async () => {
  try {
    await mongoose.connect(AppConfigs.DB_CONNECTION_STRING);
    console.log("Connected to DB successfully");
  } catch (error) {
    console.error("Error connecting to DB:", error);
    throw error;
  }
};

export const connectToRedis = async () => {
  redisClient = createClient({
    username: AppConfigs.REDIS_USERNAME,
    password: AppConfigs.REDIS_PASSWORD,
    socket: {
      host: AppConfigs.REDIS_HOST,
      port: AppConfigs.REDIS_PORT,
    },
  });

  redisClient.on("error", (err) => console.log("Redis Client Error", err));

  await redisClient.connect();
};
