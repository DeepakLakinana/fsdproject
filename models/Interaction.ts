import mongoose, { Schema, type Model } from 'mongoose'

export interface IVote {
  actorKey: string
  targetId: string
  value: -1 | 0 | 1
}

const VoteSchema = new Schema<IVote>({
  actorKey: { type: String, required: true },
  targetId: { type: String, required: true },
  value: { type: Number, enum: [-1, 0, 1], required: true },
})
VoteSchema.index({ actorKey: 1, targetId: 1 }, { unique: true })

export const VoteModel: Model<IVote> =
  mongoose.models.Vote || mongoose.model<IVote>('Vote', VoteSchema)

export interface ISavedPost {
  actorKey: string
  postId: string
}

const SavedPostSchema = new Schema<ISavedPost>({
  actorKey: { type: String, required: true },
  postId: { type: String, required: true },
})
SavedPostSchema.index({ actorKey: 1, postId: 1 }, { unique: true })

export const SavedPostModel: Model<ISavedPost> =
  mongoose.models.SavedPost || mongoose.model<ISavedPost>('SavedPost', SavedPostSchema)

export interface IReport {
  actorKey: string
  targetKind: 'post' | 'comment'
  targetId: string
  reason?: string
  createdAt: number
}

const ReportSchema = new Schema<IReport>({
  actorKey: { type: String, required: true },
  targetKind: { type: String, enum: ['post', 'comment'], required: true },
  targetId: { type: String, required: true },
  reason: { type: String, default: '' },
  createdAt: { type: Number, required: true },
})

export const ReportModel: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema)
