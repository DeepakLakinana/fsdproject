import mongoose, { Schema, type Model } from 'mongoose'
import type { SupportProviderType } from './Booking'

export interface IProvider {
  providerId: string
  supportType: SupportProviderType
  name: string
  role: string
  active: boolean
}

const ProviderSchema = new Schema<IProvider>({
  providerId: { type: String, required: true, unique: true, index: true },
  supportType: { type: String, enum: ['therapist', 'astrae_member'], required: true, index: true },
  name: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  active: { type: Boolean, default: true },
})

export const ProviderModel: Model<IProvider> =
  mongoose.models.Provider || mongoose.model<IProvider>('Provider', ProviderSchema)
