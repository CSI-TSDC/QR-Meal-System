'use client';

import { useState } from 'react';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';

interface Participant {
  participant_id: string;
  name: string;
  team_name: string;
  meals_served?: Record<string, string>;
}

interface MealAllocationProps {
  participant: Participant;
  onAllocate: (mealType: MealType) => void;
  onBack: () => void;
}

const MEAL_CONFIG: Record<MealType, { label: string; icon: string }> = {
  breakfast: { label: 'Breakfast', icon: '🍳' },
  lunch: { label: 'Lunch', icon: '🍱' },
  snacks: { label: 'Snacks', icon: '🍪' },
  dinner: { label: 'Dinner', icon: '🍛' },
};

export const MealAllocation = ({ participant, onAllocate, onBack }: MealAllocationProps) => {
  const [selectedMeal, setSelectedMeal] = useState<MealType | null>(null);
  const [isAllocating, setIsAllocating] = useState(false);

  const handleConfirm = async () => {
    if (!selectedMeal) {
      toast.error('Please select a meal to allocate');
      return;
    }

    setIsAllocating(true);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    onAllocate(selectedMeal);
    
    toast.success(
      `${MEAL_CONFIG[selectedMeal].label} allocated to ${participant.name}`,
      {
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
      }
    );

    setIsAllocating(false);
    setSelectedMeal(null);
  };

  const mealTypes: MealType[] = ['breakfast', 'lunch', 'snacks', 'dinner'];
  const mealsServed = participant.meals_served || {};

  return (
    <div className="w-full max-w-md mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back to scanner</span>
      </button>

      <Card className="p-6 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">{participant.name}</h2>
            <p className="text-muted-foreground">{participant.team_name}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-3 mb-6">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide px-1">
          Select Meal
        </h3>
        {mealTypes.map((type) => {
          const isAllocated = !!mealsServed[type];
          return (
            <Card
              key={type}
              className={`p-4 cursor-pointer transition-all ${
                selectedMeal === type
                  ? 'border-primary border-2 bg-primary/5'
                  : isAllocated
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => !isAllocated && setSelectedMeal(type)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{MEAL_CONFIG[type].icon}</span>
                  <div>
                    <p className="font-medium">{MEAL_CONFIG[type].label}</p>
                    {isAllocated && (
                      <p className="text-xs text-muted-foreground">Already served</p>
                    )}
                  </div>
                </div>
                {isAllocated && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Button
        onClick={handleConfirm}
        disabled={!selectedMeal || isAllocating}
        className="w-full"
        size="lg"
      >
        {isAllocating ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
            Allocating...
          </span>
        ) : (
          'Confirm Allocation'
        )}
      </Button>
    </div>
  );
};





