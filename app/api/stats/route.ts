import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import MealRecord from '@/models/MealRecord';

export async function GET() {
  try {
    await connectDB();

    const totalQR = await Participant.countDocuments();
    const registered = await Participant.countDocuments({ qrActive: true });

    const mealCounts = {
      breakfast: await MealRecord.countDocuments({ mealType: 'breakfast' }),
      lunch: await MealRecord.countDocuments({ mealType: 'lunch' }),
      snacks: await MealRecord.countDocuments({ mealType: 'snacks' }),
      dinner: await MealRecord.countDocuments({ mealType: 'dinner' }),
    };

    return NextResponse.json({
      success: true,
      total_qr_codes: totalQR,
      registered_participants: registered,
      meal_counts: mealCounts,
    });
  } catch (error: any) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





