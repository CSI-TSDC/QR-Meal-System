import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import MealRecord from '@/models/MealRecord';

export async function GET(
  request: NextRequest,
  { params }: { params: { participantId: string } }
) {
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
    const { participantId } = params;

    if (!participantId || participantId.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Participant ID is required' },
        { status: 400 }
      );
    }

    const decodedId = decodeURIComponent(participantId.trim());
    const participant = await Participant.findOne({ participantId: decodedId });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Participant not found' },
        { status: 404 }
      );
    }

    // Get all meals served to this participant
    const meals = await MealRecord.find({ participantId: decodedId })
      .select('mealType scanTime scannedBy')
      .sort({ scanTime: 1 })
      .lean();

    const mealsServed = meals.map((meal) => ({
      meal_type: meal.mealType,
      scan_time: meal.scanTime.toISOString(),
      scanned_by: meal.scannedBy,
    }));

    return NextResponse.json({
      success: true,
      participant: {
        participant_id: participant.participantId,
        name: participant.name || 'Unknown',
        team_name: participant.teamName || 'Unknown',
        college: participant.college || null,
        phone: participant.phone || null,
        qrActive: participant.qrActive,
        createdAt: participant.createdAt.toISOString(),
        updatedAt: participant.updatedAt.toISOString(),
        meals_served: mealsServed,
      },
    });
  } catch (error: any) {
    console.error('Error fetching participant details:', error);
    
    if (error.name === 'CastError') {
      return NextResponse.json(
        { success: false, error: 'Invalid participant ID format' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}

