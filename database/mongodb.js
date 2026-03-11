import mongoose from "mongoose"
import { DB_URI } from "../config/env.js"

const connectToDatabase = async()=>{
    try{
        if (!DB_URI) {
            throw new Error("DB_URI is not defined. Check your .env loading config.");
        }
        await mongoose.connect(DB_URI);
        console.log("Database connected successfully")
    }catch(err){
        console.log(`Not connected to the databse ${err}`)
    }
}

export default connectToDatabase