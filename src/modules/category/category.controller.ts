import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { transformCategoryListData } from "@shared/transform";
import {
  createCategoryService,
  getCategoriesService,
} from "./category.services";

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
