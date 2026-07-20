import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const REVIEWS = [
  { product: "iPhone 15 Pro", author: "Rahim", text: "Great bargaining tips at Bashundhara!", status: "pending" },
  { product: "Rice (Najirshail)", author: "Karim", text: "Prices dropped 10% this week at Karwan Bazar.", status: "pending" },
];

export default function AdminReviewsPage() {
  return (
    <div className="p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <h1 className="text-2xl font-bold">Review Moderation</h1>
        <Card>
          <div className="space-y-4">
            {REVIEWS.map((review) => (
              <div
                key={review.text}
                className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 dark:border-border-dark sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{review.product}</p>
                  <p className="text-sm text-muted">by {review.author}</p>
                  <p className="mt-1 text-sm">{review.text}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm">Approve</Button>
                  <Button variant="danger" size="sm">Reject</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
