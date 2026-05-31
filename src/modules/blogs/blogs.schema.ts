import { BlogValidationMessages } from "@shared/constants";
import z from "zod";

export const BlogValidationSchema = z.object({
  title: z
    .string()
    .min(1, { error: BlogValidationMessages.TITLE_REQUIRED })
    .min(8, { error: BlogValidationMessages.TITLE_TOO_SHORT }),
  content: z
    .string()
    .min(1, { error: BlogValidationMessages.CONTENT_REQUIRED })
    .min(20, { error: BlogValidationMessages.CONTENT_TOO_SHORT }),
  category: z
    .string()
    .nonempty({ error: BlogValidationMessages.CATEGORY_REQUIRED }),
});
