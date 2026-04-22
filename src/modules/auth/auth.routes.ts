import express, { Router } from 'express';
import validateData from '@middleware/validate.middleware';
import { LoginValidationSchema, RegistrationValidationSchema } from './auth.schema';

const authRouter = express.Router();

authRouter.post("/login",validateData(LoginValidationSchema))
authRouter.post("/register",validateData(RegistrationValidationSchema))

export default authRouter;