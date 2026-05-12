import {
  DB_CONNECTION_STRING,
  REDIS_HOST,
  REDIS_PASSWORD,
  REDIS_USERNAME,
} from "@configs/env";
import mongoose from "mongoose";
import { createClient, type RedisClientType } from "redis";

export let redisClient: RedisClientType;

export const connectToDB = async () => {
  try {
    await mongoose.connect(DB_CONNECTION_STRING);
    console.log("Connected to DB successfully");
  } catch (error) {
    console.error("Error connecting to DB:", error);
    throw error;
  }
};

export const connectToRedis = async () => {
  redisClient = createClient({
    username: REDIS_USERNAME,
    password: REDIS_PASSWORD,
    socket: {
      host: REDIS_HOST,
      port: 10740,
    },
  });

  redisClient.on("error", (err) => console.log("Redis Client Error", err));

  await redisClient.connect();
};
