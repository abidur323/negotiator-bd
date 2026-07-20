import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const SHOPS = [
  { name: "Mobile World", market: "Bashundhara City", status: "active" },
  { name: "Tech Hub", market: "New Market", status: "active" },
  { name: "Gadget Point", market: "Multiplan Center", status: "pending" },
];

export default function AdminShopsPage() {
  return (
    <div className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Shop & Market Management</h1>
          <Button>Add Market</Button>
        </div>
        <Card>
          <div className="space-y-3">
            {SHOPS.map((shop) => (
              <div
                key={shop.name}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-border-dark"
              >
                <div>
                  <p className="font-semibold">{shop.name}</p>
                  <p className="text-sm text-muted">{shop.market}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium capitalize ${shop.status === "active" ? "text-emerald-600" : "text-amber-600"}`}>
                    {shop.status}
                  </span>
                  <Button variant="secondary" size="sm">Edit</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
