import mongoose, { Schema, type Model } from 'mongoose'

export interface IComment {
  commentId: string
  postId: string
  parentCommentId: string | null
  authorName: string
  anonymous: boolean
  authorId: string
  createdAt: number
  body: string
  baseScore: number
  isSample: boolean
}

const CommentSchema = new Schema<IComment>({
  commentId: { type: String, required: true, unique: true, index: true },
  postId: { type: String, required: true, index: true },
  parentCommentId: { type: String, default: null },
  authorName: { type: String, required: true },
  anonymous: { type: Boolean, default: false },
  authorId: { type: String, required: true },
  createdAt: { type: Number, required: true },
  body: { type: String, required: true, trim: true },
  baseScore: { type: Number, default: 1 },
  isSample: { type: Boolean, default: false },
})

export const CommentModel: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema)
