'use client';

import { useState, useCallback } from 'react';
import { QRScanner } from '@/components/QRScanner';
import { RegistrationForm } from '@/components/RegistrationForm';
import { MealAllocation } from '@/components/MealAllocation';
import { QrCode, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

type ViewState = 'scanner' | 'registration' | 'meal-allocation' | 'loading';

export default function Home() {
  const [view, setView] = useState<ViewState>('scanner');
  const [scannedQR, setScannedQR] = useState<string | null>(null);
  const [currentParticipant, setCurrentParticipant] = useState<any>(null);

  const handleScan = useCallback(async (qrCode: string) => {
    setScannedQR(qrCode);
    setView('loading');

    try {
      // First check if participant exists and is registered
      const checkResponse = await fetch('/api/check-participant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participant_id: qrCode }),
      });

      const checkData = await checkResponse.json();

      if (checkData.success) {
        // Participant is registered, get their meal records
        const mealsResponse = await fetch(`/api/participant-meals/${qrCode}`);
        const mealsData = await mealsResponse.json();
        
        setCurrentParticipant({
          ...checkData,
          meals_served: mealsData.meals_served || {},
        });
        setView('meal-allocation');
      } else {
        // Check if QR is valid but not registered
        const validateResponse = await fetch('/api/validate-qr', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ participant_id: qrCode }),
        });

        const validateData = await validateResponse.json();

        if (validateData.success) {
          setView('registration');
        } else {
          toast.error(validateData.error || 'Invalid QR code');
          setView('scanner');
        }
      }
    } catch (error) {
      console.error('Error checking participant:', error);
      toast.error('Error checking participant');
      setView('scanner');
    }
  }, []);

  const handleRegister = useCallback(
    async (name: string, team: string, college: string, phone: string) => {
      if (!scannedQR) return;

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
          setCurrentParticipant({
            participant_id: data.participant_id,
            name: data.name,
            team_name: data.team_name,
            meals_served: {},
          });
          setView('meal-allocation');
          toast.success('Participant registered successfully!');
        } else {
          toast.error(data.error || 'Failed to register participant');
          setView('registration');
        }
      } catch (error) {
        console.error('Error registering participant:', error);
        toast.error('Error registering participant');
        setView('registration');
      }
    },
    [scannedQR]
  );

  const handleMealAllocate = useCallback(
    async (mealType: 'breakfast' | 'lunch' | 'snacks' | 'dinner') => {
      if (!scannedQR) return;

      try {
        const response = await fetch('/api/scan-meal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            participant_id: scannedQR,
            meal_type: mealType,
            manager_id: 'counter_1', // You can make this dynamic
          }),
        });

        const data = await response.json();

        if (data.success) {
          // Refresh meal records
          const mealsResponse = await fetch(`/api/participant-meals/${scannedQR}`);
          const mealsData = await mealsResponse.json();
          
          setCurrentParticipant({
            ...currentParticipant,
            meals_served: mealsData.meals_served || {},
          });
          toast.success(data.message);
        } else {
          toast.error(data.error || 'Failed to allocate meal');
        }
      } catch (error) {
        console.error('Error allocating meal:', error);
        toast.error('Error allocating meal');
      }
    },
    [scannedQR, currentParticipant]
  );

  const handleBack = useCallback(() => {
    setView('scanner');
    setScannedQR(null);
    setCurrentParticipant(null);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-md mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-foreground/10 flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">QR Meal System</h1>
              <p className="text-sm text-primary-foreground/70">Hackathon Management</p>
            </div>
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

        {view === 'meal-allocation' && currentParticipant && (
          <MealAllocation
            participant={currentParticipant}
            onAllocate={handleMealAllocate}
            onBack={handleBack}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 py-3 bg-background/80 backdrop-blur-sm border-t border-border">
        <p className="text-center text-xs text-muted-foreground">
          QR Meal System • Event Management
        </p>
      </footer>
    </div>
  );
}
