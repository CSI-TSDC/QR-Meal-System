'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ThemeToggle } from '@/components/ThemeToggle';
import { toast } from 'sonner';
import Link from 'next/link';

export default function GenerateQR() {
  const [count, setCount] = useState(100);
  const [startIndex, setStartIndex] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ generated: number; skipped: number } | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/generate-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count, start_index: startIndex }),
      });

      const data = await response.json();

      if (data.success) {
        setResult({ generated: data.generated, skipped: data.skipped });
        toast.success(data.message);
      } else {
        toast.error(data.error || 'Failed to generate QR codes');
      }
    } catch (error) {
      console.error('Error generating QR codes:', error);
      toast.error('Error generating QR codes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Generate QR Codes</h1>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm text-primary hover:underline">
              Back to Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>QR Code Generator</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="count">Number of QR Codes</Label>
              <Input
                id="count"
                type="number"
                min="1"
                max="10000"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 100)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start">Starting Index</Label>
              <Input
                id="start"
                type="number"
                min="1"
                value={startIndex}
                onChange={(e) => setStartIndex(parseInt(e.target.value) || 1)}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  Generating...
                </span>
              ) : (
                'Generate QR Codes'
              )}
            </Button>

            {result && (
              <div className="p-4 bg-secondary rounded-lg space-y-2">
                <p className="font-medium">Generation Complete!</p>
                <p className="text-sm text-muted-foreground">
                  Generated: {result.generated} QR codes
                </p>
                <p className="text-sm text-muted-foreground">
                  Skipped: {result.skipped} existing codes
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  QR code images are saved in /public/qr_codes/
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}





