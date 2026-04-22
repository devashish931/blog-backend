import { Collections } from "../../shared/enums";
import mongoose, { Schema } from "mongoose";


export const NoteSchema = new Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    createdBy: { type: Schema.Types.ObjectId, ref: Collections.Users, required: true }
})

const NotesModel = mongoose.model(Collections.Notes, NoteSchema);

export default NotesModel;
