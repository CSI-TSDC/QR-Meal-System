import mongoose, { Schema, Document } from 'mongoose';

export interface IParticipant extends Document {
  participantId: string;
  name?: string;
  teamName?: string;
  college?: string;
  phone?: string;
  qrActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ParticipantSchema = new Schema<IParticipant>(
  {
    participantId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      default: null,
    },
    teamName: {
      type: String,
      default: null,
    },
    college: {
      type: String,
      default: null,
    },
    phone: {
      type: String,
      default: null,
    },
    qrActive: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Participant || mongoose.model<IParticipant>('Participant', ParticipantSchema);





