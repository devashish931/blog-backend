import z from "zod";

export const LoginValidationSchema = z.object({
    email: z.email(),
    password: z.string().min(8).max(32)
})

export const RegistrationValidationSchema = z.object({
    name: z.string().min(3).max(50),
    username: z.string().min(3).max(50),
    email: z.email(),
    password: z.string().min(8).max(32)
})