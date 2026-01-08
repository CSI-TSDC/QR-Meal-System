import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import MealRecord, { MealType } from '@/models/MealRecord';

const VALID_MEALS: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

export async function POST(request: NextRequest) {
  try {
    await connectDB();
  } catch (error: any) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { success: false, error: 'Database connection failed. Please try again later.' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { participant_id, meal_type, manager_id } = body;
    
    if (!participant_id || typeof participant_id !== 'string' || participant_id.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Participant ID is required' },
        { status: 400 }
      );
    }

    if (!meal_type || typeof meal_type !== 'string' || meal_type.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Meal type is required' },
        { status: 400 }
      );
    }

    if (!manager_id || typeof manager_id !== 'string' || manager_id.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    const mealType = meal_type.trim().toLowerCase() as MealType;
    
    if (!VALID_MEALS.includes(mealType)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid meal type. Must be one of: ${VALID_MEALS.join(', ')}`,
        },
        { status: 400 }
      );
    }

    const trimmedId = participant_id.trim();
    const participant = await Participant.findOne({ 
      participantId: trimmedId 
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code - participant not found' },
        { status: 404 }
      );
    }

    if (!participant.qrActive) {
      return NextResponse.json(
        { success: false, error: 'Participant not registered. Please register first.' },
        { status: 403 }
      );
    }

    // Check if meal already served
    const existingMeal = await MealRecord.findOne({
      participantId: participant.participantId,
      mealType: mealType,
    });

    if (existingMeal) {
      return NextResponse.json(
        {
          success: false,
          error: `${mealType.charAt(0).toUpperCase() + mealType.slice(1)} already served to this participant`,
        },
        { status: 409 }
      );
    }

    // Create meal record
    const mealRecord = new MealRecord({
      participantId: participant.participantId,
      mealType: mealType,
      scannedBy: manager_id.trim(),
      scanTime: new Date(),
    });

    await mealRecord.save();

    return NextResponse.json({
      success: true,
      message: `${mealType.charAt(0).toUpperCase() + mealType.slice(1)} served successfully`,
      participant_id: participant.participantId,
      name: participant.name || 'Unknown',
      team_name: participant.teamName || 'Unknown',
      meal_type: mealType,
    });
  } catch (error: any) {
    console.error('Error scanning meal:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          error: 'Meal already served to this participant',
        },
        { status: 409 }
      );
    }

    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: 'Invalid data format' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}





