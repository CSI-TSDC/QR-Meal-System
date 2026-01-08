'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode, UtensilsCrossed, UserSearch, LayoutDashboard, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Home() {
  const router = useRouter();

  const menuOptions = [
    {
      id: 'activate',
      title: 'Activate QR',
      description: 'Register a new participant',
      icon: QrCode,
      color: 'from-blue-500 to-cyan-500',
      route: '/activate-qr',
    },
    {
      id: 'provide',
      title: 'Provide Meal',
      description: 'Serve meals to participants',
      icon: UtensilsCrossed,
      color: 'from-green-500 to-emerald-500',
      route: '/provide-meal',
    },
    {
      id: 'details',
      title: 'Get Details',
      description: 'View participant information',
      icon: UserSearch,
      color: 'from-purple-500 to-pink-500',
      route: '/get-details',
    },
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'View statistics and logs',
      icon: LayoutDashboard,
      color: 'from-orange-500 to-red-500',
      route: '/dashboard',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header with Theme Toggle */}
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-md mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-foreground/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">QR Meal System</h1>
                <p className="text-sm text-primary-foreground/70">Hackathon Management</p>
              </div>
            </div>
            <ThemeToggle variant="header" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-md mx-auto px-4 py-8">
        <div className="space-y-4">
          {menuOptions.map((option) => {
            const Icon = option.icon;
            return (
              <Card
                key={option.id}
                className="cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg border-2 hover:border-primary/50"
                onClick={() => router.push(option.route)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-16 h-16 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center shadow-lg`}
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-bold text-foreground mb-1">
                        {option.title}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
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
