import { ErrorTypes } from "./enums"

export const generateErrorFromMongoDBError = (error: any): { status: number; code: ErrorTypes; message: string } | null => {
    const errorCode =  error?.description?.code || null;
    
    if(errorCode && errorCode === 11000){
        const errorKeyValue =  error?.description?.keyValue || null;
       
        const fields = Object.keys(errorKeyValue || {});
        return {
            status: 409,
            code : ErrorTypes.CONFLICT_ERROR,
            message:`The ${fields[0]} is already in use.`,
        }
    }
    return null;
}