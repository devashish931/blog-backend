import { IUser } from "@shared/types/auth";
import { IBlog } from "@shared/types/blog";

export const buildRegisterUser = (
  overwrites: Record<string, any>,
): Partial<IUser> => {
  return {
    name: "testUser",
    username: "testUser",
    email: "testUser@mail.com",
    password: "12345678",
    ...overwrites,
  };
};

export const buildLoginUser = (overwrites: Record<string, any>) => {
  return {
    email: "testUser@mail.com",
    password: "12345678",
    ...overwrites,
  };
};

export const buildBlog = (overwrites: Record<string, any>): Partial<IBlog> => {
  return {
    title: "Dummy Title",
    content: "Dummy content to test blog creation",
    ...overwrites,
  };
};
