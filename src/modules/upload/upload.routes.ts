import { Router } from "express";
import {
  deleteFileController,
  uploadFileController,
} from "./upload.controller";
import { verifyJWTToken } from "@middleware/auth.middleware";
import multer from "multer";

const uploadRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
});

uploadRouter.use(verifyJWTToken);

uploadRouter.post("/", upload.single("file"), uploadFileController);
uploadRouter.delete("/", deleteFileController);

export default uploadRouter;
