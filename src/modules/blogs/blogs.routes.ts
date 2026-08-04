import { Router } from "express";
import {
  getBlogListController,
  getSingleBlogController,
  getMyBlogsController,
  getMyBlogController,
  createBlogController,
  updateBlogController,
  deleteBlogController,
  publishBlogController,
  unpublishBlogController,
  archiveBlogController,
  unarchiveBlogController,
  bookmarkBlogController,
  unBookmarkBlogController,
  getAdminBlogsController,
  getAdminBlogController,
  reportBlogController,
  getReportedBlogListController,
} from "./blogs.controller";
import validateData from "@middleware/validate.middleware";
import { BlogValidationSchema, ReportedValidationSchema } from "./blogs.schema";
import { verifyJWTToken } from "@middleware/auth.middleware";

const blogsRouter = Router();

blogsRouter.get("/", getBlogListController);

// /mine must be before /:slug to avoid Express matching "mine" as a slug param
blogsRouter.get("/mine", verifyJWTToken, getMyBlogsController);
blogsRouter.get("/mine/:slug", verifyJWTToken, getMyBlogController);

blogsRouter.get("/:slug", getSingleBlogController);

blogsRouter.use(verifyJWTToken);

blogsRouter.post("/", validateData(BlogValidationSchema), createBlogController);
blogsRouter.patch(
  "/:slug",
  validateData(BlogValidationSchema),
  updateBlogController,
);
blogsRouter.delete("/:slug", deleteBlogController);
blogsRouter.patch("/:slug/publish", publishBlogController);
blogsRouter.patch("/:slug/un-publish", unpublishBlogController);
blogsRouter.patch("/:slug/archive", archiveBlogController);
blogsRouter.patch("/:slug/un-archive", unarchiveBlogController);
blogsRouter.patch("/:slug/bookmark", bookmarkBlogController);
blogsRouter.patch("/:slug/un-bookmark", unBookmarkBlogController);
blogsRouter.patch(
  "/:slug/report",
  validateData(ReportedValidationSchema),
  reportBlogController,
);

export default blogsRouter;

export const adminBlogsRouter = Router();

adminBlogsRouter.get("/", getAdminBlogsController);
adminBlogsRouter.get("/reported", getReportedBlogListController);
adminBlogsRouter.get("/:slug", getAdminBlogController);
