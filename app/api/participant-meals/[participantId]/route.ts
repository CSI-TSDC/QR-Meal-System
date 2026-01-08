import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MealRecord from '@/models/MealRecord';

export async function GET(
  request: NextRequest,
  { params }: { params: { participantId: string } }
) {
  try {
    await connectDB();
    
    const { participantId } = params;

    const meals = await MealRecord.find({ participantId })
      .select('mealType scanTime')
      .sort({ scanTime: 1 });

    const mealsServed: Record<string, string> = {};
    meals.forEach((meal) => {
      mealsServed[meal.mealType] = meal.scanTime.toISOString();
    });

    return NextResponse.json({
      success: true,
      participant_id: participantId,
      meals_served: mealsServed,
    });
  } catch (error: any) {
    console.error('Error fetching participant meals:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





