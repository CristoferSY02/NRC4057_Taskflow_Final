import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        throw new Error("Falta MONGO_URI en las variables de entorno");
    }
    await mongoose.connect(uri);
    console.log("MongoDB conectado correctamente");
};