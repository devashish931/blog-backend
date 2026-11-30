import { ICategory } from "@shared/types/category";
import { sanitizeQuery } from "@shared/utils";

import { nanoid } from "nanoid";
import slugify from "slugify";
import CategoryModel from "@db/models/categories.model";
import UsersModel from "@db/models/users.model";
import { AuthorizationError, NotFoundError } from "@shared/error";
import { QueryFilter } from "mongoose";

export const getCategoriesService = async (options: Record<string, any>) => {
  const {
    page = 1,
    sort = { createdAt: -1 },
    limit = 50,
    search = "",
    active = "1",
  } = sanitizeQuery({ ...options }, { active: { type: "string" } }, "name");

  const filters: QueryFilter<ICategory> = {};
  if (active) {
    if (active === "1") {
      filters.isActive = true;
    } else if (active === "0") {
      filters.isActive = false;
    }
  }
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

export const getSingleCategoryService = async (
  slug: string,
  options: Record<string, any>,
) => {
  const { active = "1" } = sanitizeQuery(
    { ...options },
    { active: { type: "string" } },
  );
  const filters: QueryFilter<ICategory> = { slug };

  if (active) {
    if (active === "1") {
      filters.isActive = true;
    } else if (active === "0") {
      filters.isActive = false;
    }
  }

  return await CategoryModel.findOne(filters, {}, {});
};

export const createCategoryService = async (category: ICategory) => {
  let isSlugUnique = false;
  let slug = category?.slug;
  if (!slug) {
    slug = slugify(category.name.replace(/\//g, " "), {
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
      slug = slugify(`${category.name.replace(/\//g, " ")}-${nanoid(4)}`, {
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

export const updateCategoryService = async (
  categorySlug: string,
  category: Partial<ICategory>,
) => {
  const updated = await CategoryModel.findOneAndUpdate(
    { slug: categorySlug },
    category,
    { after: true },
  );
  if (!updated) throw new NotFoundError("Category not found");
  console.log("updated category", updated, category);

  return updated;
};

export const deleteCategoryService = async (categorySlug: string) => {
  const deleted = await CategoryModel.findOneAndDelete({ slug: categorySlug });
  if (!deleted) throw new NotFoundError("Category not found");
  return deleted;
};
