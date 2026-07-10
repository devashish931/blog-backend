import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import {
  transformCategoryData,
  transformCategoryListData,
} from "@shared/transform";
import {
  createCategoryService,
  deleteCategoryService,
  getCategoriesService,
  getSingleCategoryService,
  updateCategoryService,
} from "./category.services";
import { ValidationError } from "@shared/error";

export const getCategoryListController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const options = req.query || {};
    const { categories, pagination } = await getCategoriesService(options);

    const transformedCategories = transformCategoryListData(categories);
    return res.status(StatusCodes.OK).json({
      success: true,
      data: { categories: transformedCategories, pagination },
    });
  } catch (error) {
    next(error);
  }
};

export const getSingleCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slug = req.params?.slug as string;
    const options = req.query || {};
    const category = await getSingleCategoryService(slug, options);

    return res.status(StatusCodes.OK).json({
      success: true,
      data: transformCategoryData(category),
    });
  } catch (error) {
    next(error);
  }
};

export const createCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.userId || "";

    const category = await createCategoryService(req.body);
    const { name, description, slug } = category;
    res.status(StatusCodes.CREATED).json({
      success: true,
      data: { name, description, slug },
      message: "Category created successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slug = req.params?.slug as string;
    const userId = req.userId || "";

    if (!slug) {
      throw new ValidationError("Category slug isn't provided", []);
    }

    const category = await updateCategoryService(slug, req.body);

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformCategoryData(category),
      message: "Category updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const activateCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slug = req.params?.slug as string;

    if (!slug) {
      throw new ValidationError("Category slug isn't provided", []);
    }

    const category = await updateCategoryService(slug, { isActive: true });

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformCategoryData(category),
      message: "Category activated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slug = req.params?.slug as string;

    if (!slug) {
      throw new ValidationError("Category slug isn't provided", []);
    }

    const category = await updateCategoryService(slug, { isActive: false });

    res.status(StatusCodes.OK).json({
      success: true,
      data: transformCategoryData(category),
      message: "Category deactivated successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const slug = req.params?.slug as string;
    const userId = req.userId || "";

    if (!slug) {
      throw new ValidationError("Category slug isn't provided", []);
    }

    await deleteCategoryService(slug);

    res.status(StatusCodes.OK).json({
      success: true,
      data: null,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
