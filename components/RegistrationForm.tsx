'use client';

import { useState } from 'react';
import { UserPlus, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

interface RegistrationFormProps {
  qrCode: string;
  onRegister: (name: string, team: string, college: string, phone: string) => void;
  onBack: () => void;
}

interface FormErrors {
  name?: string;
  team?: string;
  college?: string;
  phone?: string;
}

export const RegistrationForm = ({ qrCode, onRegister, onBack }: RegistrationFormProps) => {
  const [name, setName] = useState('');
  const [team, setTeam] = useState('');
  const [college, setCollege] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!team.trim()) {
      newErrors.team = 'Team name is required';
    }

    if (!college.trim()) {
      newErrors.college = 'College name is required';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{7,15}$/.test(phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Phone must be 7-15 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    onRegister(name.trim(), team.trim(), college.trim(), phone.replace(/\s/g, ''));
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back to scanner</span>
      </button>

      <Card className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-accent/10 mb-2">
            <UserPlus className="w-7 h-7 text-accent" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">New Registration</h2>
          <p className="text-sm text-muted-foreground">
            QR Code: <code className="bg-secondary px-2 py-0.5 rounded text-xs">{qrCode.slice(0, 12)}...</code>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter participant name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="team">Team Name *</Label>
            <Input
              id="team"
              type="text"
              placeholder="Enter team name"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              className={errors.team ? 'border-destructive' : ''}
            />
            {errors.team && <p className="text-xs text-destructive">{errors.team}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="college">College Name *</Label>
            <Input
              id="college"
              type="text"
              placeholder="Enter college name"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className={errors.college ? 'border-destructive' : ''}
            />
            {errors.college && <p className="text-xs text-destructive">{errors.college}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number *</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="Enter phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ''))}
              className={errors.phone ? 'border-destructive' : ''}
            />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
          </div>

          <Button
            type="submit"
            className="w-full mt-6"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Registering...
              </span>
            ) : (
              'Register Participant'
            )}
          </Button>
        </form>

        <p className="text-xs text-center text-muted-foreground">
          * All fields are required and cannot be edited after registration
        </p>
      </Card>
    </div>
  );
};





