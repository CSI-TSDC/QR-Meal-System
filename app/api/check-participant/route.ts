import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';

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
    const { participant_id } = body;
    
    if (!participant_id || typeof participant_id !== 'string' || participant_id.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'No participant ID provided' },
        { status: 400 }
      );
    }

    const trimmedId = participant_id.trim();
    const participant = await Participant.findOne({ 
      participantId: trimmedId 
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
      name: participant.name || 'Unknown',
      team_name: participant.teamName || 'Unknown',
    });
  } catch (error: any) {
    console.error('Error checking participant:', error);
    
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





