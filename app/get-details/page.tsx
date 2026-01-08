'use client';

import { useState, useCallback, useRef } from 'react';
import { QRScanner } from '@/components/QRScanner';
import { ArrowLeft, Loader2, User, Calendar, UtensilsCrossed } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';
import Link from 'next/link';

interface ParticipantDetails {
  participant_id: string;
  name: string;
  team_name: string;
  college?: string;
  phone?: string;
  qrActive: boolean;
  createdAt: string;
  updatedAt: string;
  meals_served: Array<{
    meal_type: string;
    scan_time: string;
    scanned_by: string;
  }>;
}

export default function GetDetails() {
  const [details, setDetails] = useState<ParticipantDetails | null>(null);
  const processingRef = useRef(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const showErrorToast = useCallback((message: string) => {
    toast.error(message, {
      style: { background: '#ef4444', color: 'white' },
    });
  }, []);

  const handleScan = useCallback(
    async (qrCode: string) => {
      if (processingRef.current) return;

      const sanitizedQr = qrCode?.trim();
      if (!sanitizedQr) {
        showErrorToast('Invalid QR code scanned');
        return;
      }

      processingRef.current = true;
      setIsProcessing(true);

      try {
        const checkResponse = await fetch('/api/check-participant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ participant_id: sanitizedQr }),
        });

        const checkData = await checkResponse.json();

        if (!checkData.success) {
          showErrorToast(checkData.error || 'Participant not found');
          return;
        }

        const participantResponse = await fetch(
          `/api/participant-details/${encodeURIComponent(sanitizedQr)}`
        );
        const participantData = await participantResponse.json();

        if (participantData.success) {
          setDetails(participantData.participant);
        } else {
          showErrorToast(participantData.error || 'Failed to fetch participant details');
        }
      } catch (error: any) {
        console.error('Error fetching details:', error);
        if (error?.name === 'TypeError' && error?.message?.includes('fetch')) {
          showErrorToast('Network error. Please check your connection.');
        } else {
          showErrorToast('Error fetching participant details. Please try again.');
        }
      } finally {
        processingRef.current = false;
        setIsProcessing(false);
      }
    },
    [showErrorToast]
  );

  const handleBack = useCallback(() => {
    setDetails(null);
  }, []);

  const mealIcons: Record<string, string> = {
    breakfast: '🍳',
    lunch: '🍱',
    snacks: '🍪',
    dinner: '🍛',
  };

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
                <h1 className="text-xl font-bold">Get Details</h1>
                <p className="text-sm text-primary-foreground/70">View Participant Info</p>
              </div>
            </div>
            <ThemeToggle variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-md mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="relative">
            <QRScanner onScan={handleScan} isActive />
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Loading details...</p>
                </div>
              </div>
            )}
          </div>

          {details && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Participant Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Participant ID</p>
                    <p className="font-mono text-lg font-bold">{details.participant_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="text-lg font-semibold">{details.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Team</p>
                    <p className="text-lg">{details.team_name}</p>
                  </div>
                  {details.college && (
                    <div>
                      <p className="text-sm text-muted-foreground">College</p>
                      <p className="text-lg">{details.college}</p>
                    </div>
                  )}
                  {details.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="text-lg">{details.phone}</p>
                    </div>
                  )}
                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="w-4 h-4" />
                      <span>Registration Time</span>
                    </div>
                    <p className="text-sm">
                      {format(new Date(details.createdAt), 'PPpp')}
                    </p>
                  </div>
                  {details.updatedAt !== details.createdAt && (
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        <span>Last Updated</span>
                      </div>
                      <p className="text-sm">
                        {format(new Date(details.updatedAt), 'PPpp')}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UtensilsCrossed className="w-5 h-5" />
                    Meals Served
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {details.meals_served.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">
                      No meals served yet
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {details.meals_served.map((meal, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">
                              {mealIcons[meal.meal_type] || '🍽️'}
                            </span>
                            <div>
                              <p className="font-semibold capitalize">{meal.meal_type}</p>
                              <p className="text-xs text-muted-foreground">
                                Served by: {meal.scanned_by}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(meal.scan_time), 'PPp')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <button
                onClick={handleBack}
                className="w-full py-3 px-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity"
              >
                Clear Details
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

