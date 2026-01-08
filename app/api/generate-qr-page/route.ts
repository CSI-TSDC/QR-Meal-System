import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Participant from '@/models/Participant';
import { generateParticipantId, generateQRCode } from '@/lib/qr-generator';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    
    const { count = 100, start_index = 1 } = await request.json();
    
    const outputDir = join(process.cwd(), 'public', 'qr_codes');
    let generated = 0;
    let skipped = 0;

    for (let i = start_index; i < start_index + count; i++) {
      const participantId = generateParticipantId(i);
      
      // Check if already exists
      const existing = await Participant.findOne({ participantId });
      if (existing) {
        skipped++;
        continue;
      }

      // Create participant record
      const participant = new Participant({
        participantId,
        qrActive: false,
      });
      await participant.save();

      // Generate QR code image
      try {
        await generateQRCode(participantId, outputDir);
        generated++;
      } catch (error) {
        console.error(`Failed to generate QR for ${participantId}:`, error);
        // Continue even if QR generation fails
      }
    }

    return NextResponse.json({
      success: true,
      generated,
      skipped,
      message: `Generated ${generated} QR codes, skipped ${skipped} existing ones`,
    });
  } catch (error: any) {
    console.error('Error generating QR codes:', error);
    return NextResponse.json(
      { success: false, error: 'Server error' },
      { status: 500 }
    );
  }
}





