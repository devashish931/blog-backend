import BlogsModel from "@db/models/blogs.model";
import CategoryModel from "@db/models/categories.model";
import ReportedModel from "@db/models/reported.model";
import UsersModel from "@db/models/users.model";
import { BLOG_STATUS, Collections } from "@shared/enums";

export const getAdminStatsService = async () => {
  const [
    usersTotal,
    blogsTotal,
    blogsPublished,
    reportedBlogs,
    reportedUsers,
    categoriesTotal,
    categoriesActive,
  ] = await Promise.all([
    UsersModel.countDocuments(),
    BlogsModel.countDocuments(),
    BlogsModel.countDocuments({ status: BLOG_STATUS.PUBLISHED }),
    ReportedModel.aggregate([
      { $match: { target: Collections.Blogs } },
      {
        $group: {
          _id: "$targetId",
        },
      },
      {
        $count: "total",
      },
    ]),
    ReportedModel.aggregate([
      { $match: { target: Collections.Users } },
      {
        $group: {
          _id: "$targetId",
        },
      },
      {
        $count: "total",
      },
    ]),
    CategoryModel.countDocuments(),
    CategoryModel.countDocuments({ isActive: true }),
  ]);

  console.log(
    "reported",
    JSON.stringify({ reportedBlogs, reportedUsers }, null, 2),
  );

  return {
    users: {
      total: usersTotal,
      reported: reportedUsers?.[0]?.total || 0,
    },
    blogs: {
      total: blogsTotal,
      published: blogsPublished,
      reported: reportedBlogs?.[0]?.total || 0,
    },
    categories: {
      total: categoriesTotal,
      active: categoriesActive,
      inactive: categoriesTotal - categoriesActive,
    },
  };
};
