import { IUser, IUserMethods } from "@shared/types/auth";
import { Collections } from "../../shared/enums";
import bcrypt from "bcryptjs";
import mongoose, {Model, Schema} from "mongoose";


export const UserSchema = new Schema<IUser, Model<IUser, {}, IUserMethods>, IUserMethods>({
    name: {type: String, required: true},
    username: {type: String, required: true, unique: true},
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true},
    createdAt: {type: Date, default: Date.now}
})

UserSchema.pre("save",async function(){
    const user = this;
   
    if(user.isModified("password")){
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password,salt);
    }
    
})

UserSchema.methods.isValidPassword= async function(password:string):Promise<boolean>{
    try{
        return await bcrypt.compare(password, this.password);
    }catch(error){
         return false;
    }
}

const UsersModel = mongoose.model(Collections.Users, UserSchema);

export default UsersModel;