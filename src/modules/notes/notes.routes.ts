import { Router } from "express";
import { createNote, getNotes } from "./notes.controller";
import validateData from "@middleware/validate.middleware";
import { NoteValidationSchema } from "./notes.schema";

const notesRouter = Router();

notesRouter.get("/",getNotes)
notesRouter.post("/",validateData(NoteValidationSchema), createNote)

export default notesRouter;


