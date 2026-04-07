import { useState, useEffect } from "react";
import { BarChart2, TrendingUp, Clock, Award, Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRolls, computeStats, Stats } from "@/lib/storage";

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  accent?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
            <p className={`text-2xl font-bold mt-1 ${accent || ""}`}>{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </div>
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SubmissionRank({ label, data }: { label: string; data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (entries.length === 0) return null;
  const max = entries[0][1];

  return (
    <Card>
      <CardHeader className="pb-2 pt-4">
        <CardTitle className="text-sm font-semibold">{label}</CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="space-y-3">
          {entries.map(([sub, count]) => (
            <div key={sub}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-foreground">{sub}</span>
                <span className="font-semibold text-muted-foreground">{count}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const rolls = getRolls();
    setStats(computeStats(rolls));
  }, []);

  if (!stats) return null;

  const winColor = stats.winRate >= 50 ? "text-green-600" : "text-red-500";

  const hasSubData =
    Object.keys(stats.submissionsGiven).length > 0 ||
    Object.keys(stats.submissionsReceived).length > 0;

  return (
    <div className="p-4 max-w-lg mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <BarChart2 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Statistics</h1>
          <p className="text-sm text-muted-foreground">Your training snapshot</p>
        </div>
      </div>

      {stats.totalRolls === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No data yet</p>
          <p className="text-sm mt-1">Log some rolls to see your stats</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              label="Total Rolls"
              value={stats.totalRolls}
              icon={BarChart2}
            />
            <StatCard
              label="Win Rate"
              value={`${stats.winRate}%`}
              sub={`${stats.wins}W · ${stats.losses}L · ${stats.draws}D`}
              icon={TrendingUp}
              accent={winColor}
            />
            <StatCard
              label="Total Mat Time"
              value={`${stats.totalMinutes} min`}
              sub={stats.totalMinutes >= 60 ? `${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m` : undefined}
              icon={Clock}
            />
            <StatCard
              label="Avg. Roll"
              value={`${stats.avgMinutes} min`}
              icon={Clock}
            />
          </div>

          {stats.topSubmissionGiven && (
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Favourite finish</p>
                  <p className="font-bold" data-testid="text-top-submission-given">{stats.topSubmissionGiven}</p>
                  <p className="text-xs text-muted-foreground">{stats.submissionsGiven[stats.topSubmissionGiven]} time{stats.submissionsGiven[stats.topSubmissionGiven] !== 1 ? "s" : ""}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {stats.topSubmissionReceived && (
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4 text-red-500" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Most received</p>
                  <p className="font-bold" data-testid="text-top-submission-received">{stats.topSubmissionReceived}</p>
                  <p className="text-xs text-muted-foreground">{stats.submissionsReceived[stats.topSubmissionReceived]} time{stats.submissionsReceived[stats.topSubmissionReceived] !== 1 ? "s" : ""}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {hasSubData && (
            <div className="space-y-3">
              {Object.keys(stats.submissionsGiven).length > 0 && (
                <SubmissionRank label="Submissions Given" data={stats.submissionsGiven} />
              )}
              {Object.keys(stats.submissionsReceived).length > 0 && (
                <SubmissionRank label="Submissions Received" data={stats.submissionsReceived} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
