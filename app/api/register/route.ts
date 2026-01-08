import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { participant_id, name, team_name, college, phone } = await request.json();
    
    if (!participant_id || !name || !team_name) {
      return NextResponse.json(
        { success: false, error: 'Participant ID, name, and team name are required' },
        { status: 400 }
      );
    }

    const participant = await Participant.findOne({ 
      participantId: participant_id.trim() 
    });

    if (!participant) {
      return NextResponse.json(
        { success: false, error: 'Invalid QR code - not found' },
        { status: 404 }
      );
    }

    if (participant.qrActive) {
      return NextResponse.json(
        { success: false, error: 'QR code already registered' },
        { status: 409 }
      );
    }

    participant.name = name.trim();
    participant.teamName = team_name.trim();
    participant.college = college?.trim() || null;
    participant.phone = phone?.trim() || null;
    participant.qrActive = true;
    
    await participant.save();

    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      participant_id: participant.participantId,
      name: participant.name,
      team_name: participant.teamName,
    });
  } catch (error: any) {
    console.error('Error registering participant:', error);
    return NextResponse.json(
      { success: false, error: 'Database error' },
      { status: 500 }
    );
  }
}





