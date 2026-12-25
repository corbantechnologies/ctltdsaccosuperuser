"use client";

import { use, useState } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Copy, TriangleAlert, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SubPage from "@/components/general/SubPage";
import PageSkeleton from "@/components/general/PageSkeleton";
import KindBadge from "@/components/errorlog/KindBadge";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import { useFetchErrorEvent } from "@/hooks/errorlog/actions";
import { setErrorHandled } from "@/services/errorlog";
import { copyText, errorReportText } from "@/lib/errorReport";

function Row({ label, children }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-2 border-b border-stone-100 py-1.5 text-sm last:border-0">
      <dt className="text-stone-500">{label}</dt>
      <dd className="break-words text-stone-900">{children}</dd>
    </div>
  );
}

export default function ErrorEventPage({ params }) {
  const { ref } = use(params);
  const token = useAxiosAuth();
  const queryClient = useQueryClient();
  const { data: e, isLoading, isError } = useFetchErrorEvent(ref);
  const [saving, setSaving] = useState(false);

  const copy = async (withTrace) => {
    (await copyText(errorReportText(e, { withTrace })))
      ? toast.success(withTrace ? "Copied with the trace" : "Copied")
      : toast.error("Could not copy. Select the text instead.");
  };

  const toggleHandled = async () => {
    setSaving(true);
    try {
      await setErrorHandled(e.reference, !e.handled, token);
      await queryClient.invalidateQueries({ queryKey: ["errorlog-event", ref] });
      queryClient.invalidateQueries({ queryKey: ["errorlog"] });
      queryClient.invalidateQueries({ queryKey: ["errorlog-summary"] });
      toast.success(e.handled ? "Marked as not handled" : "Marked as handled");
    } catch {
      toast.error("Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SubPage backHref="/superuser/errors" backLabel="Error Log" title={ref} icon={TriangleAlert}>
      {isLoading ? (
        <PageSkeleton tiles={0} rows={6} cols={2} />
      ) : isError || !e ? (
        <p className="text-sm text-red-600">This entry was not found. Entries are kept for 30 days.</p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <KindBadge kind={e.kind} status={e.status_code} />
            {e.handled && (
              <span className="text-xs text-emerald-700">
                Handled by {e.handled_by || "a superuser"}{e.handled_at ? ` on ${format(new Date(e.handled_at), "d MMM yyyy HH:mm")}` : ""}
              </span>
            )}
            <div className="ml-auto flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => copy(false)}><Copy className="h-4 w-4" /> Copy for support</Button>
              {e.trace && <Button variant="outline" size="sm" onClick={() => copy(true)}><Copy className="h-4 w-4" /> Copy with trace</Button>}
              <Button size="sm" variant={e.handled ? "outline" : "default"} disabled={saving} onClick={toggleHandled}>
                {e.handled ? <><Undo2 className="h-4 w-4" /> Not handled</> : <><Check className="h-4 w-4" /> Mark handled</>}
              </Button>
            </div>
          </div>

          <dl className="rounded-md border bg-white px-4 py-2">
            <Row label="When">{format(new Date(e.created_at), "EEEE d MMM yyyy, HH:mm:ss")}</Row>
            <Row label="Request"><span className="font-mono text-xs">{e.method} {e.path}{e.query ? `?${e.query}` : ""}</span></Row>
            <Row label="User">{e.user_label || "Not signed in"}</Row>
            {e.portal && <Row label="Portal">{e.portal}</Row>}
            {e.error_type && <Row label="Error"><span className="font-mono text-xs">{e.error_type}</span></Row>}
            <Row label="Message"><span className="whitespace-pre-wrap">{e.message || "No message"}</span></Row>
          </dl>

          {e.kind === "refused" && (
            <p className="text-xs text-stone-500">
              A refused save means the system checked the request and said no, with the reason above. The user saw that reason. Nothing was saved.
            </p>
          )}

          {e.trace && (
            <div>
              <h2 className="mb-1 text-sm font-semibold text-stone-800">Trace (for developers)</h2>
              <pre className="overflow-x-auto rounded-md bg-stone-900 p-3 text-[11px] leading-relaxed text-stone-100">{e.trace}</pre>
            </div>
          )}
        </div>
      )}
    </SubPage>
  );
}
