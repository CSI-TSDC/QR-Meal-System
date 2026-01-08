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
    
    if (trimmedId.length > 50) {
      return NextResponse.json(
        { success: false, error: 'Invalid participant ID format' },
        { status: 400 }
      );
    }

    const participant = await Participant.findOne({ 
      participantId: trimmedId 
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code - not found in system' },
        { status: 404 }
      );
    }

    if (participant.qrActive) {
      return NextResponse.json(
        {
          success: false,
          error: 'QR already registered',
          name: participant.name || 'Unknown',
          teamName: participant.teamName || 'Unknown',
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      participant_id: trimmedId,
      message: 'QR code valid - ready for registration',
    });
  } catch (error: any) {
    console.error('Error validating QR:', error);
    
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





