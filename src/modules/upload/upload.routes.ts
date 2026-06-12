import { Router } from "express";
import {
  deleteFileController,
  uploadFileController,
} from "./upload.controller";
import { verifyJWTToken } from "@middleware/auth.middleware";
import multer from "multer";
import path from "path";
import { ValidationError } from "@shared/error";

const uploadRouter = Router();

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_EXTENSIONS = /jpeg|jpg|png|gif|webp/;
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const extName = ALLOWED_EXTENSIONS.test(
      path.extname(file.originalname).toLowerCase(),
    );
    const mimeType = ALLOWED_MIME_TYPES.includes(file.mimetype);
    if (extName && mimeType) {
      return cb(null, true);
    }

    cb(new ValidationError("Error: Only images are allowed!", []));
  },
});

uploadRouter.use(verifyJWTToken);

uploadRouter.post("/", upload.single("file"), uploadFileController);
// uploadRouter.delete("/", deleteFileController);

export default uploadRouter;
