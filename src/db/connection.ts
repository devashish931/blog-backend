import { DB_CONNECTION_STRING } from '@configs/env'
import mongoose from 'mongoose';


const connectToDB = async()=>{
    try {
        await mongoose.connect(DB_CONNECTION_STRING);
        console.log("Connected to DB successfully")
    } catch (error) {
        console.error("Error connecting to DB:", error);
        throw error;
    }
}

export default connectToDB;