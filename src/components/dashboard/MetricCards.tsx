import { Users, FileText } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface MetricCardsProps {
  activeMembers: number;
  totalPriceReports: number;
}

export function MetricCards({ activeMembers, totalPriceReports }: MetricCardsProps) {
  const metrics = [
    {
      label: "Active Community Members",
      value: activeMembers.toLocaleString(),
      icon: Users,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Total Price Reports",
      value: totalPriceReports.toLocaleString(),
      icon: FileText,
      color: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {metrics.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <div className="flex items-center gap-4">
            <div className={`rounded-lg p-3 ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted">{label}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
