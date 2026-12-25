import { Badge } from "@/components/ui/badge";

export default function KindBadge({ kind, status }) {
  return kind === "server_error" ? (
    <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">Server error {status}</Badge>
  ) : (
    <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-800">Refused {status}</Badge>
  );
}
