import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import MealRecord from '@/models/MealRecord';
import Participant from '@/models/Participant';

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
    const logs = await MealRecord.aggregate([
      {
        $lookup: {
          from: 'participants',
          localField: 'participantId',
          foreignField: 'participantId',
          as: 'participant',
        },
      },
      {
        $unwind: {
          path: '$participant',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          participant_id: '$participantId',
          name: { $ifNull: ['$participant.name', 'Unknown'] },
          team_name: { $ifNull: ['$participant.teamName', 'Unknown'] },
          meal_type: '$mealType',
          scanned_by: '$scannedBy',
          scan_time: '$scanTime',
        },
      },
      {
        $sort: { scan_time: -1 },
      },
      {
        $limit: 100,
      },
    ]);

    return NextResponse.json({
      success: true,
      logs: logs.map((log) => ({
        id: log._id?.toString() || '',
        participant_id: log.participant_id || '',
        name: log.name || 'Unknown',
        team_name: log.team_name || 'Unknown',
        meal_type: log.meal_type || '',
        scanned_by: log.scanned_by || '',
        scan_time: log.scan_time || new Date().toISOString(),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching logs:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}





