import { RequestHandler } from "express";
import { createNoteService, getNotesService } from "./notes.services";

export const getNotes:RequestHandler = async(req, res, next)=>{
    try{
        const userId = req.userId || "";
        const notes = await getNotesService(userId);
        const transformedNotes = notes.map(({title,content})=>({title,content}))
        res.status(200).json({success:true, data: transformedNotes })
    }catch(error){
        next(error)
    }
}

export const createNote:RequestHandler = async(req, res, next)=>{
    try{
        const userId = req.userId || "";
        const note = await createNoteService(req.body, userId);
        const {title, content} = note;
        res.status(200).json({success:true, data: {title,content}, message: "Note created successfully" })
    }catch(error){
        next(error)
    }
}