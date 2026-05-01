import express, { Router } from 'express';
import validateData from '@middleware/validate.middleware';
import {
  LoginValidationSchema,
  RegistrationValidationSchema,
} from './auth.schema';
import { loginController, registerController } from './auth.controller';

const authRouter = express.Router();

authRouter.post('/login', validateData(LoginValidationSchema), loginController);
authRouter.post(
  '/register',
  validateData(RegistrationValidationSchema),
  registerController,
);

export default authRouter;
