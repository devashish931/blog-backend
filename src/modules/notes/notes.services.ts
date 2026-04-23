import NotesModel from "@db/models/notes.model"
import { ErrorTypes } from "@shared/enums"
import { INote } from "@shared/types/note"

export const getNotesService = async (userId:string)=>{
    try{
     return await NotesModel.find({createdBy: userId})
    }catch(error){
        throw {
            status: 500,
            code: ErrorTypes.InternalServerError,
            message: "Error fetching notes",
            description: error,
        }
    }
}

export const createNoteService = async (note:INote,userId:string)=>{
    try{
     return await NotesModel.create({...note, createdBy: userId})
    }catch(error){
        throw {
            status: 500,
            code: ErrorTypes.InternalServerError,
            message: "Error fetching notes",
            description: error,
        }
    }
}