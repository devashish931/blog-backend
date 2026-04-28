import BlogsModel from "@db/models/blogs.model"
import { ErrorTypes } from "@shared/enums"
import { IBlog } from "@shared/types/blog"

export const getBlogsService = async (userId:string)=>{
    try{
     return await BlogsModel.find({createdBy: userId})
    }catch(error){
        throw {
            status: 500,
            code: ErrorTypes.InternalServerError,
            message: "Error fetching blogs",
            description: error,
        }
    }
}

export const createBlogService = async (blog:IBlog,userId:string)=>{
    try{
     return await BlogsModel.create({...blog, createdBy: userId})
    }catch(error){
        throw {
            status: 500,
            code: ErrorTypes.InternalServerError,
            message: "Error fetching blogs",
            description: error,
        }
    }
}