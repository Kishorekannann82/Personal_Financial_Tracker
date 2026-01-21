import { AreaChart } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <AreaChart className="h-8 w-8 text-primary" />
      <h1 className="text-2xl font-bold text-foreground">
        Kishorelytics<span className="text-primary">Tracker</span>
      </h1>
    </div>
  );
}
