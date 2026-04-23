import { JWT_SECRET } from '@configs/env';
import { ErrorTypes } from '@shared/enums';
import {  RequestHandler } from 'express';
import jwt from 'jsonwebtoken';


export const verifyJWTToken: RequestHandler = (req, res, next)=>{
    const token = req.headers["authorization"];
    const authError = {
            status: 401,
            code: ErrorTypes.AuthenticationError,
            message: "Unauthorized access",
        }
    if(!token){
        return next(authError)
    }
    try{
        const [schema, _token] = token.split(" ");
        if(schema === "Bearer"){
            const decoded = jwt.verify(_token, JWT_SECRET) as {userId: string}            
            req.userId = decoded.userId;
            next()
        }else{
            return next(authError)
        }
    }catch(error){
        return next(authError)
    }
}