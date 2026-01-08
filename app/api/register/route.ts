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
    const { participant_id, name, team_name, college, phone } = body;
    
    // Validate required fields
    if (!participant_id || typeof participant_id !== 'string' || participant_id.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Participant ID is required' },
        { status: 400 }
      );
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      );
    }

    if (!team_name || typeof team_name !== 'string' || team_name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Team name is required' },
        { status: 400 }
      );
    }

    // Validate field lengths
    if (name.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: 'Name is too long (max 100 characters)' },
        { status: 400 }
      );
    }

    if (team_name.trim().length > 100) {
      return NextResponse.json(
        { success: false, error: 'Team name is too long (max 100 characters)' },
        { status: 400 }
      );
    }

    if (college && college.trim().length > 200) {
      return NextResponse.json(
        { success: false, error: 'College name is too long (max 200 characters)' },
        { status: 400 }
      );
    }

    if (phone && phone.trim().length > 20) {
      return NextResponse.json(
        { success: false, error: 'Phone number is too long (max 20 characters)' },
        { status: 400 }
      );
    }

    const trimmedId = participant_id.trim();
    const participant = await Participant.findOne({ 
      participantId: trimmedId 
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
    
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: 'Invalid data format' },
        { status: 400 }
      );
    }

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: 'Duplicate entry detected' },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}





