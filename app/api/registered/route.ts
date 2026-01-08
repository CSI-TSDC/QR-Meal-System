import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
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
    const participants = await Participant.find({ qrActive: true })
      .select('participantId name teamName')
      .sort({ participantId: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      participants: participants.map((p) => ({
        participant_id: p.participantId || '',
        name: p.name || 'Unknown',
        team_name: p.teamName || 'Unknown',
      })),
    });
  } catch (error: any) {
    console.error('Error fetching registered participants:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}





