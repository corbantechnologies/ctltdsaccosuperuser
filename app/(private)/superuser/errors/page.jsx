"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { Copy, Search, TriangleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import KindBadge from "@/components/errorlog/KindBadge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatTiles from "@/components/general/StatTiles";
import { TableSkeleton } from "@/components/general/PageSkeleton";
import { useFetchErrorLog, useFetchErrorLogSummary } from "@/hooks/errorlog/actions";
import { copyText, errorReportText } from "@/lib/errorReport";

const KINDS = [
  { value: "", label: "All" },
  { value: "server_error", label: "Server errors" },
  { value: "refused", label: "Refused saves" },
];

const PAGE_SIZE = 50;

export default function ErrorLogPage() {
  const [kind, setKind] = useState("");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showHandled, setShowHandled] = useState(false);
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const q = { page };
    if (kind) q.kind = kind;
    if (search) q.search = search;
    if (startDate) q.start_date = startDate;
    if (endDate) q.end_date = endDate;
    if (!showHandled) q.handled = false;
    return q;
  }, [kind, search, startDate, endDate, showHandled, page]);

  const { data, isLoading, isError } = useFetchErrorLog(params);
  const { data: summary } = useFetchErrorLogSummary();
  const rows = data?.results || (Array.isArray(data) ? data : []);
  const total = data?.count ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const reset = (fn) => (v) => { fn(v); setPage(1); };

  const copy = async (e) => {
    (await copyText(errorReportText(e))) ? toast.success(`${e.reference} copied`) : toast.error("Could not copy. Select the text instead.");
  };

  return (
    <div className="w-full space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-stone-900 flex items-center gap-2">
          <TriangleAlert className="h-5 w-5 text-[var(--accent)]" /> Error Log
        </h1>
        <p className="text-xs text-stone-500">
          Server errors and saves the system refused, kept for {summary?.keep_days ?? 30} days. Passwords and keys are never stored.
        </p>
      </div>

      <StatTiles
        tiles={[
          { label: "Server errors (24h)", value: summary?.last_24_hours?.server_errors ?? "–", tone: summary?.last_24_hours?.server_errors ? "bad" : "default" },
          { label: "Refused (24h)", value: summary?.last_24_hours?.refused ?? "–", tone: summary?.last_24_hours?.refused ? "warn" : "default" },
          { label: "Server errors (7 days)", value: summary?.last_7_days?.server_errors ?? "–" },
          { label: "Refused (7 days)", value: summary?.last_7_days?.refused ?? "–" },
          { label: "Server errors not handled", value: summary?.unhandled_server_errors ?? "–", tone: summary?.unhandled_server_errors ? "bad" : "good" },
        ]}
      />

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex rounded-md border bg-white p-0.5 text-xs">
          {KINDS.map((k) => (
            <button
              key={k.value}
              type="button"
              onClick={() => reset(setKind)(k.value)}
              className={`rounded px-2.5 py-1 ${kind === k.value ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100"}`}
            >
              {k.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
          <Input
            value={search}
            onChange={(e) => reset(setSearch)(e.target.value)}
            placeholder="Page, message or user"
            className="h-8 w-56 pl-8 text-xs"
          />
        </div>
        <label className="flex items-center gap-1 text-xs text-stone-500">
          From
          <Input type="date" value={startDate} onChange={(e) => reset(setStartDate)(e.target.value)} className="h-8 w-36 text-xs" />
        </label>
        <label className="flex items-center gap-1 text-xs text-stone-500">
          To
          <Input type="date" value={endDate} onChange={(e) => reset(setEndDate)(e.target.value)} className="h-8 w-36 text-xs" />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-stone-600">
          <input type="checkbox" checked={showHandled} onChange={(e) => reset(setShowHandled)(e.target.checked)} />
          Show handled
        </label>
      </div>

      {isLoading ? (
        <TableSkeleton rows={8} cols={5} />
      ) : isError ? (
        <p className="text-sm text-red-600">Could not load the error log. Only superusers can see it.</p>
      ) : (
        <div className="rounded-md border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>What happened</TableHead>
                <TableHead>User</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id} className={e.handled ? "opacity-60" : ""}>
                  <TableCell className="whitespace-nowrap text-xs text-stone-600">
                    {format(new Date(e.created_at), "d MMM yyyy HH:mm")}
                    <div className="font-mono text-[11px] text-stone-400">{e.reference}</div>
                  </TableCell>
                  <TableCell><KindBadge kind={e.kind} status={e.status_code} /></TableCell>
                  <TableCell className="max-w-xl">
                    <Link href={`/superuser/errors/${e.reference}`} className="block hover:underline">
                      <span className="font-mono text-[11px] text-stone-500">{e.method} {e.path}</span>
                      <span className="block text-xs text-stone-800 line-clamp-2">{e.message || e.error_type || "No message"}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-xs text-stone-600">{e.user_label || "Not signed in"}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => copy(e)}>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </Button>
                    <Button asChild variant="outline" size="sm" className="h-7 px-2 text-xs">
                      <Link href={`/superuser/errors/${e.reference}`}>Open</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-stone-500">
                    Nothing here. {showHandled ? "" : "Tick Show handled to see entries already dealt with."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t p-3 text-xs text-stone-600">
              <span>Page {page} of {pages} · {total} entries</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
