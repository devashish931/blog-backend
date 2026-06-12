import { AppConfigs } from "@configs/env";
import PendingUploadModel from "@db/models/uploads.model";
import { InternalServerError } from "@shared/error";
import { TAsset } from "@shared/types/common";
import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";

cloudinary.config({
  cloud_name: AppConfigs.CLOUDINARY_CLOUD_NAME,
  api_key: AppConfigs.CLOUDINARY_API_KEY,
  api_secret: AppConfigs.CLOUDINARY_API_SECRET,
});

export const uploadFileService = async (
  file: Express.Multer.File,
  type: "avatar" | "blogs",
) => {
  const uploadPromise = new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: type === "avatar" ? "avatars" : "blogs" },
      (error, result) => {
        if (error) {
          reject(
            new InternalServerError(`Error uploading file: ${error?.message}`),
          );
        }

        resolve({
          publicId: result?.public_id,
          url: result?.url,
          height: result?.height,
          width: result?.width,
        });
      },
    );
    streamifier.createReadStream(file.buffer).pipe(uploadStream);
  });

  const result = await uploadPromise;
  const { publicId } = result as TAsset;
  await PendingUploadModel.create({ publicId });
  return result;
};

export const deleteFileService = async (publicId: string) => {
  const deletePromise = new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(publicId, (error, result) => {
      if (error) {
        reject(
          new InternalServerError(`Error deleting file: ${error?.message}`),
        );
      }

      resolve(result);
    });
  });

  const result = await deletePromise;
  await PendingUploadModel.findOneAndDelete({ publicId });
  return result;
};
