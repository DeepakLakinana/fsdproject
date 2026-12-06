import mongoose, { Schema, type Model } from 'mongoose'

export type SupportProviderType = 'therapist' | 'astrae_member'
export type SessionFormat = 'video' | 'audio' | 'chat'
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled'

export interface IBooking {
  bookingId: string
  actorKey: string
  userId: string | null
  supportType: SupportProviderType
  specialistName: string
  format: SessionFormat
  date: string
  timeSlot: string
  clientName: string
  contactEmail: string
  note?: string
  status: BookingStatus
  createdAt: number
}

const BookingSchema = new Schema<IBooking>({
  bookingId: { type: String, required: true, unique: true, index: true },
  actorKey: { type: String, required: true, index: true },
  userId: { type: String, default: null },
  supportType: { type: String, enum: ['therapist', 'astrae_member'], required: true },
  specialistName: { type: String, required: true, trim: true },
  format: { type: String, enum: ['video', 'audio', 'chat'], required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  clientName: { type: String, required: true, trim: true },
  contactEmail: { type: String, required: true, trim: true, lowercase: true },
  note: { type: String, default: '', trim: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'completed', 'cancelled'],
    default: 'pending',
  },
  createdAt: { type: Number, required: true, index: -1 },
})

export const BookingModel: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema)
