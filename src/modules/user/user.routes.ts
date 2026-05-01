import { Router } from 'express';
import {
  createUserBlogController,
  getUserBlogListController,
  getUserSingleBlogController,
  publishUserBlogController,
  unPublishUserBlogController,
} from './user.controller';
import validateData from '@middleware/validate.middleware';
import { BlogValidationSchema } from './user.schema';

const userRouter = Router();

userRouter.post(
  '/blog',
  validateData(BlogValidationSchema),
  createUserBlogController,
);
userRouter.get('/blogs', getUserBlogListController);
userRouter.get('/blog/:slug', getUserSingleBlogController);
userRouter.patch('/blog/:slug/publish/', publishUserBlogController);
userRouter.patch('/blog/:slug/unpublish/', unPublishUserBlogController);

export default userRouter;
