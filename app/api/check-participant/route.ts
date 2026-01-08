import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { participant_id } = await request.json();
    
    if (!participant_id) {
      return NextResponse.json(
        { success: false, error: 'No participant ID provided' },
        { status: 400 }
      );
    }

    const participant = await Participant.findOne({ 
      participantId: participant_id.trim() 
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code' },
        { status: 404 }
      );
    }

    if (!participant.qrActive) {
      return NextResponse.json(
        { success: false, error: 'QR not registered - participant must register first' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      participant_id: participant.participantId,
      name: participant.name,
      team_name: participant.teamName,
    });
  } catch (error: any) {
    console.error('Error checking participant:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





