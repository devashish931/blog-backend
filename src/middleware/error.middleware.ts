import { ErrorTypes } from "../shared/enums";
import { generateErrorFromMongoDBError } from "../shared/utils";
import { ErrorRequestHandler } from "express";
import {MongoError} from "mongodb"


export const errorMiddleware:ErrorRequestHandler = (error, req, res, next) => {
    const errorObject = {
        success: false,
        code: error.code || ErrorTypes.InternalServerError,
        message: error.message || "Internal Server Error",
        status: error.status || 500,
        details: {
            errors: error.errors || []
        }
    }

    const mongoDBError = generateErrorFromMongoDBError(error as MongoError);
    
    if(mongoDBError){
        errorObject.code = mongoDBError.code;
        errorObject.message = mongoDBError.message;
        errorObject.status = mongoDBError.status;
    }

    res.status(errorObject.status).send(errorObject);
}