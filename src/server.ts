import dotenv from "dotenv";
dotenv.config();

import { AppConfigs } from "@configs/env";
import { connectToDB, connectToRedis } from "@db/connection";
import app from "./app";
import { checkIfEnvVarsDefined } from "@shared/utils";

const startServer = async () => {
  try {
    const { areAllDefined, undefinedVariables } =
      checkIfEnvVarsDefined(AppConfigs);

    if (!areAllDefined) {
      throw `Environment variables ${undefinedVariables.join(", ")} not defined`;
    }

    await connectToDB();
    await connectToRedis();
    app.listen(AppConfigs.PORT, () => {
      console.log(`Server is running on port ${AppConfigs.PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
