import z from "zod";

export const NoteValidationSchema = z.object({
    title: z.string().min(8),
    content: z.string().min(20),
})