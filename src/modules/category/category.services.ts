import { ICategory } from "@shared/types/category";
import { sanitizeQuery } from "@shared/utils";

import { nanoid } from "nanoid";
import slugify from "slugify";
import CategoryModel from "@db/models/categories.model";

export const getCategoriesService = async (
  options: Record<string, any>,
  onlyActive: boolean = true,
) => {
  const {
    page = 1,
    sort = "-createdAt",
    limit = 50,
    ...restQuery
  } = sanitizeQuery({
    ...options,
    ...(onlyActive ? { isActive: true } : {}),
  });

  const [categories, totalEntries] = await Promise.all([
    CategoryModel.find({ ...restQuery })
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    CategoryModel.countDocuments(restQuery),
  ]);

  const totalPages = Math.ceil(totalEntries / limit);
  return {
    categories,
    pagination: {
      total: totalEntries,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      currentPage: page,
      limit,
    },
  };
};

export const createCategoryService = async (category: ICategory) => {
  let isSlugUnique = false;
  let slug = category?.slug;
  if (!slug) {
    slug = slugify(category.name, { lower: true });
  }

  while (!isSlugUnique) {
    const _category = await CategoryModel.findOne({ slug });
    if (!_category) {
      isSlugUnique = true;
    } else {
      slug = slugify(`${category.name}-${nanoid(4)}`, { lower: true });
    }
  }
  return await CategoryModel.create({
    ...category,
    slug,
  });
};
