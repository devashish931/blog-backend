import dotenv from "dotenv";
dotenv.config();

import { AppConfigs } from "../configs/env";
import UsersModel from "../db/models/users.model";
import { USER_ROLES } from "../shared/enums";
import mongoose from "mongoose";

const email = process.argv[2];

if (!email) {
  console.error("Provide email to promote user to Admin");
  process.exit(1);
}

async function promote() {
  await mongoose.connect(AppConfigs.DB_CONNECTION_STRING);

  const user = await UsersModel.findOneAndUpdate(
    { email },
    { role: USER_ROLES.ADMIN },
    { after: true },
  );

  if (!user) {
    console.error("User not exists with email: ", email);
    process.exit(1);
  }

  console.log(`User with email:${email} promoted to Admin`);
  process.exit(0);
}

promote();
