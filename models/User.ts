import mongoose, { Schema, type Model } from 'mongoose'

export type UserRole = 'member' | 'support_member' | 'therapist' | 'moderator' | 'admin'

export interface IUser {
  name: string
  email: string
  passwordHash: string
  role: UserRole
  createdAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['member', 'support_member', 'therapist', 'moderator', 'admin'],
      default: 'member',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
