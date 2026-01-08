'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { QRScanner } from '@/components/QRScanner';
import { RegistrationForm } from '@/components/RegistrationForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import Link from 'next/link';

type ViewState = 'scanner' | 'registration' | 'loading';

export default function ActivateQR() {
  const router = useRouter();
  const [view, setView] = useState<ViewState>('scanner');
  const [scannedQR, setScannedQR] = useState<string | null>(null);
  const processingRef = useRef(false);

  const handleScan = useCallback(async (qrCode: string) => {
    if (processingRef.current) return;
    processingRef.current = true;

    if (!qrCode || qrCode.trim().length === 0) {
      toast.error('Invalid QR code scanned');
      processingRef.current = false;
      return;
    }

    setScannedQR(qrCode);
    setView('loading');

    try {
      const validateResponse = await fetch('/api/validate-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participant_id: qrCode }),
      });

      const validateData = await validateResponse.json();

      if (validateData.success) {
        setView('registration');
      } else {
        if (validateData.error === 'QR already registered') {
          toast.error('QR code already registered', {
            description: `${validateData.name || 'Unknown'} - ${validateData.teamName || 'Unknown'}`,
            style: {
              background: '#ef4444',
              color: 'white',
            },
          });
        } else {
          toast.error(validateData.error || 'Invalid QR code', {
            style: {
              background: '#ef4444',
              color: 'white',
            },
          });
        }
        setView('scanner');
      }
    } catch (error: any) {
      console.error('Error validating QR:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        toast.error('Network error. Please check your connection.', {
          style: {
            background: '#ef4444',
            color: 'white',
          },
        });
      } else {
        toast.error('Error validating QR code. Please try again.', {
          style: {
            background: '#ef4444',
            color: 'white',
          },
        });
      }
      setView('scanner');
    } finally {
      processingRef.current = false;
    }
  }, []);

  const handleRegister = useCallback(
    async (name: string, team: string, college: string, phone: string) => {
      if (processingRef.current) return;
      processingRef.current = true;

      if (!scannedQR) {
        toast.error('No QR code to register', {
          style: {
            background: '#ef4444',
            color: 'white',
          },
        });
        return;
      }

      setView('loading');

      try {
        const response = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            participant_id: scannedQR,
            name,
            team_name: team,
            college,
            phone,
          }),
        });
        const data = await response.json();

        if (data.success) {
          toast.success('Participant registered successfully!', {
            description: `${data.name} has been activated`,
            style: {
              background: '#10b981',
              color: 'white',
            },
          });
          // Go back to home after successful registration
          setTimeout(() => {
            router.push('/');
          }, 1500);
        } else {
          toast.error(data.error || 'Failed to register participant', {
            style: {
              background: '#ef4444',
              color: 'white',
            },
          });
          setView('registration');
        }
      } catch (error: any) {
        console.error('Error registering participant:', error);
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          toast.error('Network error. Please check your connection.', {
            style: {
              background: '#ef4444',
              color: 'white',
            },
          });
        } else {
          toast.error('Error registering participant. Please try again.', {
            style: {
              background: '#ef4444',
              color: 'white',
            },
          });
        }
        setView('registration');
      } finally {
        processingRef.current = false;
      }
    },
    [scannedQR, router]
  );

  const handleBack = useCallback(() => {
    setView('scanner');
    setScannedQR(null);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-md mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 hover:opacity-80">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold">Activate QR</h1>
                <p className="text-sm text-primary-foreground/70">Register Participant</p>
              </div>
            </div>
            <ThemeToggle variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-md mx-auto px-4 py-8">
        {view === 'loading' && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        )}

        {view === 'scanner' && (
          <QRScanner onScan={handleScan} isActive={view === 'scanner'} />
        )}

        {view === 'registration' && scannedQR && (
          <RegistrationForm
            qrCode={scannedQR}
            onRegister={handleRegister}
            onBack={handleBack}
          />
        )}
      </main>
    </div>
  );
}

