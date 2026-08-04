import { ValidationError } from "@shared/error";
import { RequestHandler } from "express";
import { deleteFileService, uploadFileService } from "./upload.services";

export const uploadFileController: RequestHandler = async (req, res, next) => {
  try {
    const file = req.file;
    const type = req.body.type;
    console.log("type data", req.body.type);

    if (!file) throw new ValidationError("No file uploaded", []);
    const data = await uploadFileService(file, type);
    res
      .status(200)
      .json({ success: true, data, message: "File uploaded successfully" });
  } catch (error) {
    next(error);
  }
};

export const deleteFileController: RequestHandler = async (req, res, next) => {
  const { publicId } = req.query;
  try {
    if (!publicId) throw new ValidationError("publicId is required", []);
    const data = await deleteFileService(publicId as string);
    res
      .status(200)
      .json({ success: true, data, message: "File deleted successfully" });
  } catch (error) {
    next(error);
  }
};
