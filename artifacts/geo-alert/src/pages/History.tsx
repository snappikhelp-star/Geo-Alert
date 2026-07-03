import { useState } from "react";
import { History as HistoryIcon, MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { clearHistory, loadHistory, type HistoryEntry } from "@/lib/storage";
import { formatCoordinate, formatDistance } from "@/lib/geo";

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>(() => loadHistory());

  const handleClear = () => {
    clearHistory();
    setEntries([]);
  };

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-bold" data-testid="text-history-title">
          <HistoryIcon className="h-5 w-5" /> Alert History
        </h1>
        {entries.length > 0 && (
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleClear} data-testid="button-clear-history">
            <Trash2 className="h-4 w-4" /> Clear
          </Button>
        )}
      </div>

      {entries.length === 0 ? (
        <Card className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center" data-testid="card-empty-history">
          <MapPin className="h-8 w-8 text-muted-foreground" />
          <p className="font-semibold">No alerts yet</p>
          <p className="text-sm text-muted-foreground">Triggered alerts will show up here with distance and coordinates.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {entries.map((entry) => (
            <Card key={entry.id} className="p-4" data-testid={`card-history-${entry.id}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold" data-testid={`text-history-date-${entry.id}`}>
                    {entry.date} &bull; {entry.time}
                  </p>
                  <p className="text-sm text-muted-foreground">Radius triggered: {entry.radius} m</p>
                </div>
                <span className="rounded-full bg-primary/15 px-3 py-1 text-sm font-bold text-primary" data-testid={`text-history-distance-${entry.id}`}>
                  {formatDistance(entry.distance)}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-muted-foreground">Your position</p>
                  <p className="font-mono">
                    {formatCoordinate(entry.currentLatitude)}, {formatCoordinate(entry.currentLongitude)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Target</p>
                  <p className="font-mono">
                    {formatCoordinate(entry.targetLatitude)}, {formatCoordinate(entry.targetLongitude)}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
