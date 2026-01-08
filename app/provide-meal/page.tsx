'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { QRScanner } from '@/components/QRScanner';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';

type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
type ViewState = 'meal-selection' | 'scanner';

const MEAL_CONFIG: Record<MealType, { label: string; icon: string; color: string }> = {
  breakfast: { label: 'Breakfast', icon: '🍳', color: 'from-yellow-500 to-orange-500' },
  lunch: { label: 'Lunch', icon: '🍱', color: 'from-green-500 to-emerald-500' },
  snacks: { label: 'Snacks', icon: '🍪', color: 'from-amber-500 to-yellow-500' },
  dinner: { label: 'Dinner', icon: '🍛', color: 'from-purple-500 to-pink-500' },
};

export default function ProvideMeal() {
  const router = useRouter();
  const [view, setView] = useState<ViewState>('meal-selection');
  const [selectedMeal, setSelectedMeal] = useState<MealType | null>(null);
  const processingRef = useRef(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleMealSelect = (mealType: MealType) => {
    setSelectedMeal(mealType);
    setView('scanner');
  };

  const showErrorToast = useCallback((message: string, description?: string) => {
    toast.error(message, {
      description,
      style: { background: '#ef4444', color: 'white' },
    });
  }, []);

  const showSuccessToast = useCallback((message: string, description?: string) => {
    toast.success(message, {
      description,
      style: { background: '#10b981', color: 'white' },
    });
  }, []);

  const handleScan = useCallback(
    async (qrCode: string) => {
      if (processingRef.current) return;

      const sanitizedQr = qrCode?.trim();
      if (!selectedMeal) {
        showErrorToast('No meal selected');
        return;
      }

      if (!sanitizedQr) {
        showErrorToast('Invalid QR code scanned');
        return;
      }

      processingRef.current = true;
      setIsProcessing(true);

      try {
        const response = await fetch('/api/scan-meal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            participant_id: sanitizedQr,
            meal_type: selectedMeal,
            manager_id: 'counter_1',
          }),
        });

        const data = await response.json();

        if (data.success) {
          showSuccessToast('Successfully served', `${MEAL_CONFIG[selectedMeal].label} served to ${data.name || 'participant'}`);
          // Keep scanner open for next participant
        } else {
          const errorMessage: string = data.error || 'Failed to serve meal';

          if (
            errorMessage.toLowerCase().includes('already served') ||
            errorMessage.toLowerCase().includes('meal already served')
          ) {
            showErrorToast(
              'Already served',
              `${MEAL_CONFIG[selectedMeal].label} has already been served to this participant`
            );
          } else {
            showErrorToast(errorMessage);
          }
        }
      } catch (error: any) {
        console.error('Error serving meal:', error);
        if (error?.name === 'TypeError' && error?.message?.includes('fetch')) {
          showErrorToast('Network error. Please check your connection.');
        } else {
          showErrorToast('Error serving meal. Please try again.');
        }
      } finally {
        processingRef.current = false;
        setIsProcessing(false);
      }
    },
    [router, selectedMeal, showErrorToast, showSuccessToast]
  );

  const handleBack = useCallback(() => {
    if (view === 'scanner') {
      setView('meal-selection');
      setSelectedMeal(null);
    } else {
      router.push('/');
    }
  }, [view, router]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-md mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={handleBack} className="flex items-center gap-2 hover:opacity-80">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold">Provide Meal</h1>
                <p className="text-sm text-primary-foreground/70">
                  {selectedMeal ? `Serving ${MEAL_CONFIG[selectedMeal].label}` : 'Select Meal Type'}
                </p>
              </div>
            </div>
            <ThemeToggle variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-md mx-auto px-4 py-8">
        {view === 'meal-selection' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-center mb-6">Select Meal Type</h2>
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as MealType[]).map((mealType) => {
              const config = MEAL_CONFIG[mealType];
              return (
                <Card
                  key={mealType}
                  className="cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg border-2 hover:border-primary/50"
                  onClick={() => handleMealSelect(mealType)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-16 h-16 rounded-xl bg-linear-to-br ${config.color} flex items-center justify-center shadow-lg text-3xl`}
                      >
                        {config.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-foreground">{config.label}</h3>
                        <p className="text-sm text-muted-foreground">Tap to scan QR code</p>
                      </div>
                      <div className="text-muted-foreground">
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {view === 'scanner' && selectedMeal && (
          <div className="relative">
            <QRScanner onScan={handleScan} isActive={view === 'scanner'} />
            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Processing...</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

