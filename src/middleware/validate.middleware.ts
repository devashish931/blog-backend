import { ErrorTypes } from "../shared/enums";
import { NextFunction, Request, Response } from "express"
import z from "zod"

const validateData = (schema: z.ZodObject<any>) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = schema.safeParse(req.body);
            
            if (!result.success) {
                const errors = result.error.issues.map((issue) => ({
                    message: `${issue.path.join(".")} - ${issue.message}`
                }));
                return next({
                    status: 400,
                    code: ErrorTypes.ValidationError,
                    message: "Invalid data",
                    errors
                });
            }
            req.body = result.data;
            next();
            
        } catch (err) {
            return next(err);
        }
    };
};

export default validateData;