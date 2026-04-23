import express from 'express';

import { errorMiddleware } from "@middleware/error.middleware";
import authRouter from "./modules/auth/auth.routes";
import { verifyJWTToken } from "@middleware/auth.middleware";
import notesRouter from "./modules/notes/notes.routes";

const app = express();

app.use(express.json())
app.use("/auth",authRouter)

app.use(verifyJWTToken)
app.use("/notes",notesRouter)

app.get("/",(req,res)=>{
    res.send("This is a test Notes app")
})

app.use(errorMiddleware)


export default app;
