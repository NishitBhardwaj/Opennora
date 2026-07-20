import { Card, CardContent, EmptyState } from "@openora/ui";
import { MessageIcon } from "@openora/ui";

export default function MessagesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">Messages</h1>
      <Card>
        <CardContent className="py-8">
          <EmptyState
            icon={<MessageIcon className="h-8 w-8" />}
            title="No messages yet"
            description="Universal messaging across the ecosystem (Social, Marketplace, Jobs) is built in the Social phase on top of the shared Conversation model."
          />
        </CardContent>
      </Card>
    </div>
  );
}
