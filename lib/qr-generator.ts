import QRCode from 'qrcode';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export function generateParticipantId(index: number): string {
  return `EVENT2026_P_${index.toString().padStart(6, '0')}`;
}

export async function generateQRCode(participantId: string, outputDir: string): Promise<string> {
  try {
    await mkdir(outputDir, { recursive: true });
    
    // Generate QR code as buffer
    const qrBuffer = await QRCode.toBuffer(participantId, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 500,
      margin: 2,
    });

    const filePath = join(outputDir, `${participantId}.png`);
    await writeFile(filePath, qrBuffer);
    
    return filePath;
  } catch (error) {
    throw new Error(`Failed to generate QR code: ${error}`);
  }
}

