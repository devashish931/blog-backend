import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectToDB } from "../src/db/connection";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.DB_CONNECTION_STRING = mongoServer.getUri();
  connectToDB();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});
