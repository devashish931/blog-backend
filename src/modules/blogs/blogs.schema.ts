import {
  BlogValidationMessages,
  ReportedValidationMessages,
} from "@shared/constants";
import z from "zod";

export const BlogValidationSchema = z.object({
  title: z
    .string()
    .nonempty({ error: BlogValidationMessages.TITLE_REQUIRED })
    .min(8, { error: BlogValidationMessages.TITLE_TOO_SHORT })
    .max(160, { error: BlogValidationMessages.TITLE_TOO_LONG }),
  description: z
    .string()
    .nonempty({ error: BlogValidationMessages.DESCRIPTION_REQUIRED })
    .min(20, { error: BlogValidationMessages.DESCRIPTION_TOO_SHORT })
    .max(300, { error: BlogValidationMessages.DESCRIPTION_TOO_LONG }),
  content: z
    .string()
    .nonempty({ error: BlogValidationMessages.CONTENT_REQUIRED })
    .min(20, { error: BlogValidationMessages.CONTENT_TOO_SHORT }),
  category: z
    .string()
    .nonempty({ error: BlogValidationMessages.CATEGORY_REQUIRED }),
  tags: z
    .array(z.string())
    .nonempty({ error: BlogValidationMessages.TAGS_REQUIRED }),
  coverImage: z
    .object(
      {
        publicId: z.string().nonempty({
          error: BlogValidationMessages.COVER_IMAGE_PUBLIC_ID_REQUIRED,
        }),
        url: z
          .url({ error: BlogValidationMessages.COVER_IMAGE_URL_INVALID })
          .nonempty({ error: BlogValidationMessages.COVER_IMAGE_URL_REQUIRED }),
        height: z.number().positive({
          error: BlogValidationMessages.COVER_IMAGE_HEIGHT_INVALID,
        }),
        width: z.number().positive({
          error: BlogValidationMessages.COVER_IMAGE_WIDTH_INVALID,
        }),
      },
      { error: BlogValidationMessages.COVER_IMAGE_REQUIRED },
    )
    .strict(),
});

export const ReportedValidationSchema = z.object({
  reason: z
    .string()
    .nonempty({ error: ReportedValidationMessages.REASON_REQUIRED })
    .min(3, { error: ReportedValidationMessages.REASON_TOO_SHORT }),
});
