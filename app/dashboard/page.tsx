'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { format } from 'date-fns';
import Link from 'next/link';

interface Stats {
  total_qr_codes: number;
  registered_participants: number;
  meal_counts: {
    breakfast: number;
    lunch: number;
    snacks: number;
    dinner: number;
  };
}

interface Log {
  id: string;
  participant_id: string;
  name: string;
  team_name: string;
  meal_type: string;
  scanned_by: string;
  scan_time: string;
}

interface Participant {
  participant_id: string;
  name: string;
  team_name: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, logsRes, participantsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/logs'),
        fetch('/api/registered'),
      ]);

      const statsData = await statsRes.json();
      const logsData = await logsRes.json();
      const participantsData = await participantsRes.json();

      if (statsData.success) setStats(statsData);
      if (logsData.success) setLogs(logsData.logs);
      if (participantsData.success) setParticipants(participantsData.participants);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  const registeredTotal = stats?.registered_participants || 0;

  const mealIcons: Record<string, string> = {
    breakfast: '🍳',
    lunch: '🍱',
    snacks: '🍪',
    dinner: '🍛',
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">🎯 QR Meal System Dashboard</h1>
            <div className="flex items-center gap-4">
              <Link href="/" className="text-sm hover:underline">
                Home
              </Link>
              <Link href="/generate-qr" className="text-sm hover:underline">
                Generate QR
              </Link>
              <Link href="/dashboard" className="text-sm font-semibold underline">
                Dashboard
              </Link>
              <ThemeToggle variant="header" />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-8 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.total_qr_codes || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">Total QR Codes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.registered_participants || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">Registered</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.meal_counts.breakfast || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">🍳 Breakfast</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.meal_counts.lunch || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">🍱 Lunch</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.meal_counts.snacks || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">🍪 Snacks</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold">{stats?.meal_counts.dinner || 0}</div>
              <div className="text-sm text-muted-foreground mt-1">🍛 Dinner</div>
            </CardContent>
          </Card>
        </div>

        {/* Meal Progress Bars */}
        <Card>
          <CardHeader>
            <CardTitle>Meal Distribution Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(['breakfast', 'lunch', 'snacks', 'dinner'] as const).map((meal) => {
              const count = stats?.meal_counts[meal] || 0;
              const percent = registeredTotal > 0 ? Math.round((count / registeredTotal) * 100) : 0;
              return (
                <div key={meal}>
                  <div className="flex justify-between mb-2">
                    <span>
                      {mealIcons[meal]} {meal.charAt(0).toUpperCase() + meal.slice(1)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {count}/{registeredTotal} ({percent}%)
                    </span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Live Scan Logs */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Live Scan Logs</CardTitle>
              <Button variant="outline" size="sm" onClick={loadData}>
                🔄 Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Time</th>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Team</th>
                    <th className="text-left p-2">Meal</th>
                    <th className="text-left p-2">Manager</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center p-4 text-muted-foreground">
                        No meal scans yet
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="border-b">
                        <td className="p-2">
                          {format(new Date(log.scan_time), 'HH:mm:ss')}
                        </td>
                        <td className="p-2 font-medium">{log.name}</td>
                        <td className="p-2">{log.team_name}</td>
                        <td className="p-2">
                          {mealIcons[log.meal_type] || ''} {log.meal_type.charAt(0).toUpperCase() + log.meal_type.slice(1)}
                        </td>
                        <td className="p-2">{log.scanned_by}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Registered Participants */}
        <Card>
          <CardHeader>
            <CardTitle>Registered Participants</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Use these IDs for manual entry in Meal Scan
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Participant ID</th>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Team</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="text-center p-4 text-muted-foreground">
                        No registrations yet
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => (
                      <tr key={p.participant_id} className="border-b">
                        <td className="p-2">
                          <code className="bg-secondary px-2 py-1 rounded text-xs">
                            {p.participant_id}
                          </code>
                        </td>
                        <td className="p-2 font-medium">{p.name}</td>
                        <td className="p-2">{p.team_name}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

