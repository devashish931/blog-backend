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
    sort = { createdAt: -1 },
    limit = 50,
    search = "",
  } = sanitizeQuery({ ...options }, {}, "name");

  const filters: Record<string, any> = {};
  if (onlyActive) filters.isActive = true;
  if (search) {
    const pattern = new RegExp(search, "i");
    filters.$or = [
      { name: { $regex: pattern } },
      { description: { $regex: pattern } },
    ];
  }

  const [categories, totalEntries] = await Promise.all([
    CategoryModel.find(filters)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    CategoryModel.countDocuments(filters),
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
    slug = slugify(category.name, {
      lower: true,
      trim: true,
      remove: /[*+~.()'"!:@]/g,
    });
  }

  while (!isSlugUnique) {
    const _category = await CategoryModel.findOne({ slug });
    if (!_category) {
      isSlugUnique = true;
    } else {
      slug = slugify(`${category.name}-${nanoid(4)}`, {
        lower: true,
        trim: true,
        remove: /[*+~.()'"!:@]/g,
      });
    }
  }
  return await CategoryModel.create({
    ...category,
    isActive: false,
    slug,
  });
};
