import mongoose, { Schema, Document } from 'mongoose';

export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

export interface IMealRecord extends Document {
  participantId: string;
  mealType: MealType;
  scannedBy: string;
  scanTime: Date;
}

const MealRecordSchema = new Schema<IMealRecord>(
  {
    participantId: {
      type: String,
      required: true,
      index: true,
    },
    mealType: {
      type: String,
      required: true,
      enum: ['breakfast', 'lunch', 'snacks', 'dinner'],
    },
    scannedBy: {
      type: String,
      required: true,
    },
    scanTime: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Unique constraint to prevent duplicate meals per participant
MealRecordSchema.index({ participantId: 1, mealType: 1 }, { unique: true });

export default mongoose.models.MealRecord || mongoose.model<IMealRecord>('MealRecord', MealRecordSchema);


