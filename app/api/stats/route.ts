import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import MealRecord from '@/models/MealRecord';

export async function GET() {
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
    const [totalQR, registered, breakfast, lunch, snacks, dinner] = await Promise.all([
      Participant.countDocuments(),
      Participant.countDocuments({ qrActive: true }),
      MealRecord.countDocuments({ mealType: 'breakfast' }),
      MealRecord.countDocuments({ mealType: 'lunch' }),
      MealRecord.countDocuments({ mealType: 'snacks' }),
      MealRecord.countDocuments({ mealType: 'dinner' }),
    ]);

    return NextResponse.json({
      success: true,
      total_qr_codes: totalQR || 0,
      registered_participants: registered || 0,
      meal_counts: {
        breakfast: breakfast || 0,
        lunch: lunch || 0,
        snacks: snacks || 0,
        dinner: dinner || 0,
      },
    });
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}





