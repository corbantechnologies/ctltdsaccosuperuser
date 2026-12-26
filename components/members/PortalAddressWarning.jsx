"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { apiActions } from "@/tools/axios";

const LABELS = {
  member_portal_url: "member portal",
  admin_portal_url: "admin portal",
  superuser_portal_url: "superuser portal",
};

// Emails link to the portal addresses in SACCO Settings. Any that are empty
// fall back to localhost, so links in activation emails don't work.
export default function PortalAddressWarning({ className = "" }) {
  const { data } = useQuery({
    queryKey: ["public-settings-portal-urls"],
    queryFn: async () => (await apiActions.get("/api/v1/settings/public/")).data,
    staleTime: 60_000,
  });
  if (!data) return null;
  const missing = Object.keys(LABELS).filter((k) => !data[k] || String(data[k]).includes("localhost"));
  if (!missing.length) return null;
  return (
    <div className={`flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 ${className}`}>
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        The {missing.map((k) => LABELS[k]).join(", ")} address{missing.length > 1 ? "es are" : " is"} not set, so
        links in emails go to localhost and don't work. Fill {missing.length > 1 ? "them" : "it"} in under{" "}
        <Link href="/superuser/settings" className="font-medium underline">SACCO Settings &gt; References &amp; portals</Link>.
      </p>
    </div>
  );
}
