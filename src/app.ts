import dotenv from "dotenv";
dotenv.config(); // Load environment variables from .env file

import { PORT } from '@configs/env';
import connectToDB from '@db/connection';
import express from 'express';

import { errorMiddleware } from "@middleware/error.middleware";
import authRouter from "./modules/auth/auth.routes";

const app = express();

app.use(express.json())
app.use("/auth",authRouter)

app.get("/",(req,res)=>{
    res.send("This is a test Notes app")
})

app.use(errorMiddleware)



app.listen(PORT, async ()=>{
    await connectToDB();
    console.log(`Server is running on port ${PORT}`)
})
