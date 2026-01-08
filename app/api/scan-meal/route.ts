import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import MealRecord, { MealType } from '@/models/MealRecord';

const VALID_MEALS: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { participant_id, meal_type, manager_id } = await request.json();
    
    if (!participant_id || !meal_type || !manager_id) {
      return NextResponse.json(
        { success: false, error: 'Participant ID, meal type, and manager ID are required' },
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

    const participant = await Participant.findOne({ 
      participantId: participant_id.trim() 
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code - participant not found' },
        { status: 404 }
      );
    }

    if (!participant.qrActive) {
      return NextResponse.json(
        { success: false, error: 'Participant not registered' },
        { status: 403 }
      );
    }

    // Try to create meal record - unique constraint will prevent duplicates
    try {
      const mealRecord = new MealRecord({
        participantId: participant.participantId,
        mealType: mealType,
        scannedBy: manager_id.trim(),
        scanTime: new Date(),
      });

      await mealRecord.save();

      return NextResponse.json({
        success: true,
        message: `${mealType.toUpperCase()} served successfully`,
        participant_id: participant.participantId,
        name: participant.name,
        team_name: participant.teamName,
        meal_type: mealType,
      });
    } catch (error: any) {
      // Check if it's a duplicate key error
      if (error.code === 11000) {
        return NextResponse.json(
          {
            success: false,
            error: `${mealType.toUpperCase()} already served to this participant`,
          },
          { status: 409 }
        );
      }
      throw error;
    }
  } catch (error: any) {
    console.error('Error scanning meal:', error);
    return NextResponse.json(
      { success: false, error: 'Database error' },
      { status: 500 }
    );
  }
}





