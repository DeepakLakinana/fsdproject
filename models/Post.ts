import mongoose, { Schema, type Model } from 'mongoose'
import type { CategorySlug } from '@/lib/forum-data'

export interface IPost {
  postId: string
  categorySlug: CategorySlug
  authorName: string
  anonymous: boolean
  authorId: string
  createdAt: number
  title: string
  body: string
  image?: { src: string; alt: string }
  baseScore: number
  isSample: boolean
}

const PostSchema = new Schema<IPost>({
  postId: { type: String, required: true, unique: true, index: true },
  categorySlug: {
    type: String,
    enum: ['safety', 'wellness', 'career', 'relationships', 'general'],
    required: true,
    index: true,
  },
  authorName: { type: String, required: true },
  anonymous: { type: Boolean, default: false },
  authorId: { type: String, required: true },
  createdAt: { type: Number, required: true, index: -1 },
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  image: {
    src: { type: String },
    alt: { type: String },
  },
  baseScore: { type: Number, default: 1 },
  isSample: { type: Boolean, default: false },
})

export const PostModel: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>('Post', PostSchema)
