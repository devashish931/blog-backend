import { Router } from 'express';
import {
  getBlogListController,
  getSingleBlogController,
} from './blogs.controller';

const blogsRouter = Router();

blogsRouter.get('/', getBlogListController);
blogsRouter.get('/:slug', getSingleBlogController);

export default blogsRouter;
