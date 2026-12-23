"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ReversalResult from "@/components/reversals/ReversalResult";

const API = () => `${process.env.NEXT_PUBLIC_BASE_URL}/api/v1/reversals/reset/`;

// Which list of names each part can be narrowed to.
const PARTS = [
  { key: "savings_deposits", list: "saving_types", narrow: "Only these saving types" },
  { key: "fee_payments", list: "fee_types", narrow: "Only these fee types" },
  { key: "loan_payments", list: "loan_products", narrow: "Only these loan products" },
  { key: "onboarded_loans", list: "loan_products", narrow: "Only these loan products" },
];

// Selective reset: clear chosen kinds of loaded data so it can be loaded
// again, while the SACCO is in setup mode. Members, products, types, settings
// and GL accounts stay. Transactions are reversed on their own dates (never
// deleted); onboarded loans not yet in the GL are removed.
export default function SelectiveResetPage() {
  const { data: session } = useSession();
  const token = session?.user?.token;
  const [info, setInfo] = useState(null);
  const [parts, setParts] = useState({});
  const [narrow, setNarrow] = useState({});
  const [dates, setDates] = useState({ date_from: "", date_to: "" });
  const [reason, setReason] = useState("");
  const [confirmName, setConfirmName] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!token) return;
    fetch(API(), { headers: { Authorization: `Token ${token}` } })
      .then((r) => r.json())
      .then(setInfo)
      .catch(() => toast.error("Could not load the reset options."));
  }, [token]);

  const scopes = () =>
    Object.fromEntries(
      PARTS.filter((p) => parts[p.key]).map((p) => [p.key, narrow[p.key]?.length ? narrow[p.key] : "all"])
    );

  const run = async (dryRun) => {
    if (!Object.keys(scopes()).length) return toast.error("Choose what to reset.");
    if (!reason.trim()) return toast.error("Give a reason.");
    setBusy(true);
    try {
      const res = await fetch(API(), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Token ${token}` },
        body: JSON.stringify({ scopes: scopes(), ...dates, reason, dry_run: dryRun, confirm_name: confirmName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || "Reset failed.");
      setResult(data);
      if (data.applied) toast.success(data.detail);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!info) return <p className="text-sm text-stone-500">Loading...</p>;
  const checked = result && !result.applied && !result.problems?.length && result.count > 0;
  const nameOk = confirmName.trim().toLowerCase() === (info.sacco_name || "").trim().toLowerCase();

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">Selective reset</h1>
        <p className="text-sm text-stone-500">
          Clears chosen kinds of loaded data so they can be loaded again. Members, products, saving and fee types,
          settings and GL accounts always stay. Deposits, fee payments and repayments are reversed on their own dates
          (nothing is deleted, and the audit log keeps every step). Onboarded loans that aren&apos;t in the GL yet are
          removed, as on the Onboarding page. For a single upload, the admin portal&apos;s Undo this upload is enough.
        </p>
      </div>

      {!info.setup_mode_on && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Reset only works while the SACCO is in setup mode.{" "}
          <Link href="/superuser/setup-mode" className="underline font-medium">Start setup mode</Link> first.
        </div>
      )}

      <fieldset className="space-y-3" disabled={!info.setup_mode_on}>
        <legend className="text-sm font-medium text-stone-800">What to reset</legend>
        {PARTS.map((p) => (
          <div key={p.key} className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={!!parts[p.key]}
                onCheckedChange={(v) => { setParts((s) => ({ ...s, [p.key]: !!v })); setResult(null); }}
              />
              {info.scopes?.[p.key]}
            </label>
            {parts[p.key] && (info[p.list] || []).length > 0 && (
              <div className="ml-6 space-y-1">
                <p className="text-xs text-stone-500">{p.narrow} (none ticked means all):</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {info[p.list].map((name) => {
                    const cur = narrow[p.key] || [];
                    return (
                      <label key={name} className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={cur.includes(name)}
                          onCheckedChange={() => {
                            setNarrow((s) => ({ ...s, [p.key]: cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name] }));
                            setResult(null);
                          }}
                        />
                        {name}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="date_from">Dated from (optional)</Label>
            <Input id="date_from" type="date" value={dates.date_from}
              onChange={(e) => { setDates((d) => ({ ...d, date_from: e.target.value })); setResult(null); }} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="date_to">Dated to (optional)</Label>
            <Input id="date_to" type="date" value={dates.date_to}
              onChange={(e) => { setDates((d) => ({ ...d, date_to: e.target.value })); setResult(null); }} />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="reason">Reason</Label>
          <Textarea id="reason" rows={2} value={reason} onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Member deposits loaded from the wrong column; reloading" />
        </div>

        <ReversalResult result={result} />

        <div className="flex flex-wrap items-end gap-2">
          <Button size="sm" variant="outline" onClick={() => run(true)} disabled={busy}>
            {busy ? "Checking..." : "Check (dry run)"}
          </Button>
        </div>

        {checked && (
          <div className="space-y-2 border-t border-stone-200 pt-3">
            <Label htmlFor="confirm">Type the SACCO&apos;s name to confirm: <span className="font-semibold">{info.sacco_name}</span></Label>
            <Input id="confirm" value={confirmName} onChange={(e) => setConfirmName(e.target.value)} autoComplete="off" />
            <Button size="sm" variant="destructive" onClick={() => run(false)} disabled={busy || !nameOk}>
              <RotateCcw className="h-4 w-4 mr-2" /> Reset {result.count} item(s)
            </Button>
          </div>
        )}
      </fieldset>
    </div>
  );
}
