import BlogsModel from "@db/models/blogs.model";
import CategoryModel from "@db/models/categories.model";
import ReportedModel from "@db/models/reported.model";
import UsersModel from "@db/models/users.model";
import { BLOG_STATUS } from "@shared/enums";

export const getAdminStatsService = async () => {
  const [
    usersTotal,
    blogsTotal,
    blogsPublished,
    reported,
    categoriesTotal,
    categoriesActive,
  ] = await Promise.all([
    UsersModel.countDocuments(),
    BlogsModel.countDocuments(),
    BlogsModel.countDocuments({ status: BLOG_STATUS.PUBLISHED }),
    ReportedModel.aggregate([
      { $group: { _id: { target: "$target", targetId: "$targetId" } } },
      { $group: { _id: "$_id.target", count: { $sum: 1 } } },
    ]),
    CategoryModel.countDocuments(),
    CategoryModel.countDocuments({ isActive: true }),
  ]);

  return {
    users: {
      total: usersTotal,
      reported: 0,
    },
    blogs: {
      total: blogsTotal,
      published: blogsPublished,
      reported: 0,
    },
    categories: {
      total: categoriesTotal,
      active: categoriesActive,
      inactive: categoriesTotal - categoriesActive,
    },
    reported,
  };
};
