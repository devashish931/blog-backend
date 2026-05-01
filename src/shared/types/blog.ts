import { BLOG_STATUS } from '@shared/enums';

export interface IBlog {
  title: string;
  content: string;
  slug: string;
  status: BLOG_STATUS;
  publishedAt: string;
  createdAt: string;
  createdBy: string;
}
