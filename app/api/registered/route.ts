import { NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';

export async function GET() {
  try {
    await connectDB();

    const participants = await Participant.find({ qrActive: true })
      .select('participantId name teamName')
      .sort({ participantId: 1 });

    return NextResponse.json({
      success: true,
      participants: participants.map((p) => ({
        participant_id: p.participantId,
        name: p.name,
        team_name: p.teamName,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching registered participants:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





