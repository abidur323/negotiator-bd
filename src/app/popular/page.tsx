import { MainLayout } from "@/components/layout/MainLayout";
import { Card } from "@/components/ui/Card";

export default function PopularPage() {
  const markets = [
    { name: "Bashundhara City", city: "Dhaka", reports: 1240 },
    { name: "New Market", city: "Dhaka", reports: 980 },
    { name: "Chittagong New Market", city: "Chittagong", reports: 756 },
    { name: "Multiplan Center", city: "Dhaka", reports: 645 },
    { name: "Zindabazar", city: "Sylhet", reports: 432 },
  ];

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <h1 className="text-2xl font-bold">Popular Markets</h1>
          <div className="space-y-3">
            {markets.map((m, i) => (
              <Card key={m.name}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-primary">#{i + 1}</span>
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-sm text-muted">{m.city}</p>
                    </div>
                  </div>
                  <span className="text-sm text-muted">{m.reports.toLocaleString()} reports</span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
