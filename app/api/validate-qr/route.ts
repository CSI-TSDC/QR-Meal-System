import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { participant_id } = await request.json();
    
    if (!participant_id || typeof participant_id !== 'string') {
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
        { success: false, error: 'Invalid QR code - not found in system' },
        { status: 404 }
      );
    }

    if (participant.qrActive) {
      return NextResponse.json(
        {
          success: false,
          error: 'QR already registered',
          name: participant.name,
          teamName: participant.teamName,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      participant_id: participant_id,
      message: 'QR code valid - ready for registration',
    });
  } catch (error: any) {
    console.error('Error validating QR:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





