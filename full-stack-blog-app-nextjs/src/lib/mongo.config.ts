import mongoose from "mongoose";

const { MONGO_URI } = process.env;

if (!MONGO_URI) {
  throw new Error("Invalid enviroment Variable MONGO URI");
}

export function connect() {
  return mongoose
    .connect(MONGO_URI!, {
      tls: true,
    })
    .then(() => console.log("database connected sucessfully"))
    .catch(() => {
      console.log("database connection failed");
    });
}
