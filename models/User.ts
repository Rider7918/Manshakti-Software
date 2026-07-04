import { Schema, model, models, type Document } from "mongoose"

export interface UserDocument extends Document {
  email: string
  password: string
  createdAt: Date
}

const UserSchema = new Schema<UserDocument>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
})

export const User = models.User || model<UserDocument>("User", UserSchema)
