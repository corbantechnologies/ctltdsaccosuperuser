"use client";

import { Button } from "@/components/ui/button";
import { ExternalLink, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import toast from "react-hot-toast";

// The Django admin no longer has its own password form. This asks the API
// for a one-time link (valid 60 seconds) that signs this browser in to it.
export default function OpenAdminPanel() {
  const { data: session } = useSession();
  const [busy, setBusy] = useState(false);

  const open = async () => {
    // Open the tab first so the browser does not block it as a pop-up.
    const tab = window.open("", "_blank");
    setBusy(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/auth/admin-launch/`, {
        method: "POST",
        headers: { Authorization: `Token ${session?.user?.token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.detail || "Could not open the admin panel.");
      if (tab) tab.location.href = data.url;
      else window.location.href = data.url;
    } catch (err) {
      tab?.close();
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={open} disabled={busy || !session?.user?.token}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
      Open admin panel
    </Button>
  );
}
