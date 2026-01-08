'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, XCircle } from 'lucide-react';

interface QRScannerProps {
  onScan: (qrCode: string) => void;
  isActive: boolean;
}

export const QRScanner = ({ onScan, isActive }: QRScannerProps) => {
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isStoppingRef = useRef<boolean>(false);
  const decodingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isActive) {
      // Clean up if scanner exists and is not active
      if (scannerRef.current && !isStoppingRef.current) {
        isStoppingRef.current = true;
        const scanner = scannerRef.current;
        scannerRef.current = null;
        
        scanner
          .stop()
          .then(() => {
            try {
              scanner.clear();
            } catch (e) {
              // Ignore clear errors
            }
            isStoppingRef.current = false;
          })
          .catch(() => {
            // Ignore errors when stopping inactive scanner
            try {
              scanner.clear();
            } catch (e) {
              // Ignore clear errors
            }
            isStoppingRef.current = false;
          });
      }
      return;
    }

    const initScanner = async () => {
      setIsInitializing(true);
      setError(null);
      isStoppingRef.current = false;

      try {
        // Clean up any existing scanner first
        if (scannerRef.current && !isStoppingRef.current) {
          isStoppingRef.current = true;
          const oldScanner = scannerRef.current;
          scannerRef.current = null;
          
          try {
            await oldScanner.stop();
            oldScanner.clear();
          } catch (e) {
            // Ignore cleanup errors
            try {
              oldScanner.clear();
            } catch (clearErr) {
              // Ignore clear errors too
            }
          }
          isStoppingRef.current = false;
        }

        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            if (!decodedText || decodedText.trim().length === 0) return;
            if (decodingRef.current) return;
            decodingRef.current = true;

            try {
              onScan(decodedText.trim());
            } catch (scanErr) {
              console.error('QR onScan handler error:', scanErr);
              setError('Unable to process QR. Please try again.');
            }

            // Short cooldown to prevent rapid duplicate scans while keeping camera live
            setTimeout(() => {
              decodingRef.current = false;
            }, 800);
          },
          (errorMessage) => {
            // Silent error handling for QR scanning
            // Only log if it's a significant error
            if (errorMessage && !errorMessage.includes('NotFoundException')) {
              console.debug('QR scan error:', errorMessage);
            }
          }
        );

        setIsInitializing(false);
      } catch (err: any) {
        console.error('Scanner error:', err);
        setError(err?.message || 'Failed to access camera');
        setIsInitializing(false);
        scannerRef.current = null;
      }
    };

    initScanner();

    return () => {
      if (scannerRef.current && !isStoppingRef.current) {
        isStoppingRef.current = true;
        const scanner = scannerRef.current;
        scannerRef.current = null; // Clear ref first to prevent multiple stops
        
        // Safely stop and clear scanner
        const cleanup = async () => {
          try {
            // Try to stop the scanner
            await scanner.stop();
          } catch (err: any) {
            // Ignore "not running" errors - scanner might already be stopped
            const errMsg = err?.message?.toLowerCase() || '';
            if (errMsg && !errMsg.includes('not running') && !errMsg.includes('not started') && !errMsg.includes('not paused')) {
              // Only log unexpected errors
              console.debug('Scanner stop error:', err.message);
            }
          } finally {
            // Always try to clear, even if stop failed
            try {
              scanner.clear();
            } catch (clearErr) {
              // Ignore clear errors - they're expected
            }
            isStoppingRef.current = false;
          }
        };
        
        cleanup();
      }
    };
  }, [isActive, onScan]);

  if (!isActive) return null;

  return (
    <div className="flex flex-col items-center gap-6 animate-fade-in">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-2">
          <Camera className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Scan QR Code</h2>
        <p className="text-muted-foreground">Position the QR code within the frame</p>
      </div>

      <div className="relative w-full max-w-sm">
        <div
          id="qr-reader"
          ref={containerRef}
          className="w-full aspect-square rounded-2xl overflow-hidden bg-secondary border-2 border-dashed border-border"
        />
        
        {isInitializing && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/80 rounded-2xl">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">Initializing camera...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary/95 rounded-2xl p-6">
            <div className="flex flex-col items-center gap-3 text-center">
              <XCircle className="w-12 h-12 text-destructive" />
              <p className="text-sm text-destructive font-medium">{error}</p>
              <p className="text-xs text-muted-foreground">
                Please ensure camera permissions are granted
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        <span>Scanner active</span>
      </div>
    </div>
  );
};

