import { CategoryValidationMessages } from "@shared/constants";
import z from "zod";

export const CategoryValidationSchema = z.object({
  name: z
    .string()
    .nonempty({ error: CategoryValidationMessages.NAME_REQUIRED })
    .min(3, { error: CategoryValidationMessages.NAME_TOO_SHORT }),
  color: z
    .string()
    .nonempty({ error: CategoryValidationMessages.COLOR_REQUIRED })
    .min(3, { error: CategoryValidationMessages.COLOR_TOO_SHORT }),
  description: z
    .string()
    .nonempty({ error: CategoryValidationMessages.DESCRIPTION_REQUIRED })
    .min(20, { error: CategoryValidationMessages.DESCRIPTION_TOO_SHORT }),
  slug: z
    .string()
    .min(3, { error: CategoryValidationMessages.SLUG_TOO_SHORT })
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      error: CategoryValidationMessages.SLUG_INVALID,
    })
    .optional(),
});
