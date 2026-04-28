import mongoose from "mongoose";

const connectToDB = async () => {
  try {
    const connectionString = process.env.DB_CONNECTION_STRING || "";
    await mongoose.connect(connectionString);
    console.log("Connected to DB successfully");
  } catch (error) {
    console.error("Error connecting to DB:", error);
    throw error;
  }
};

export default connectToDB;
