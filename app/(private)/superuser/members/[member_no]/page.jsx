"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Mail, Shield, UserRound } from "lucide-react";
import { useFetchMemberDetail } from "@/hooks/members/actions";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import { sendActivationLink } from "@/services/members";
import { confirmToast } from "@/lib/confirm-toast";
import PageSkeleton from "@/components/general/PageSkeleton";
import SubPage from "@/components/general/SubPage";
import UpdateMemberRole from "@/forms/members/UpdateMemberRole";
import StaffAccessNote from "@/components/staff/StaffAccessNote";
import PortalAddressWarning from "@/components/members/PortalAddressWarning";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const fmtDate = (v) => (v ? new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-md border border-stone-200 bg-white">
      <div className="border-b border-stone-100 px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-stone-900">
          <Icon className="h-4 w-4 text-[var(--accent)]" /> {title}
        </h2>
        {description && <p className="mt-0.5 text-xs text-stone-500">{description}</p>}
      </div>
      <div className="px-4 py-3">{children}</div>
    </section>
  );
}

function Field({ label, value }) {
  return (
    <div className="flex justify-between gap-4 border-b border-stone-100 py-1.5 text-sm last:border-0">
      <span className="text-stone-500">{label}</span>
      <span className="text-right text-stone-900 break-all">{value || "—"}</span>
    </div>
  );
}

export default function SuperuserMemberDetail() {
  const { member_no } = useParams();
  const token = useAxiosAuth();
  const { data: member, isLoading, refetch } = useFetchMemberDetail(member_no);
  const [roleModal, setRoleModal] = useState(false);
  const [sending, setSending] = useState(false);
  const queryClient = useQueryClient();

  if (isLoading) return <PageSkeleton />;
  if (!member) return <div className="p-8 text-center text-stone-500">Member not found</div>;

  const refetchAll = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ["member", member_no] });
    queryClient.invalidateQueries({ queryKey: ["members"] });
  };

  const roles = [];
  if (member.is_member) roles.push("Member");
  if (member.is_sacco_admin) roles.push("SACCO Admin");
  if (member.user_type === "staff" || member.user_type === "hybrid") roles.push(member.staff_role_name ? `Staff: ${member.staff_role_name}` : "Staff");
  if (member.is_superuser) roles.push("Superuser");

  const name = [member.first_name, member.middle_name, member.last_name].filter(Boolean).join(" ");

  const sendLink = async () => {
    if (!(await confirmToast(`Send ${member.first_name || "this person"} a new activation link at ${member.email}? It lets them set a new password.`))) return;
    setSending(true);
    try {
      const res = await sendActivationLink(member.member_no, token);
      toast.success(res?.detail || "Activation link sent.");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not send the link.");
    } finally {
      setSending(false);
    }
  };

  return (
    <SubPage backHref="/superuser/members" backLabel="Members" title={name || member.member_no} description={member.member_no}>
      <div className="flex flex-wrap items-center gap-2">
        {roles.map((r) => (
          <Badge key={r} variant="outline" className="bg-stone-50">{r}</Badge>
        ))}
        <Badge variant="outline" className={member.is_approved ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}>
          {member.is_approved ? "Approved" : "Pending approval"}
        </Badge>
        {!member.is_active && <Badge variant="outline" className="bg-red-50 text-red-700">Switched off</Badge>}
        {member.membership_status && member.membership_status !== "Active" && (
          <Badge variant="outline" className="bg-stone-100">{member.membership_status}</Badge>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={UserRound} title="Details">
          <Field label="Email" value={member.email} />
          <Field label="Phone" value={member.phone} />
          <Field label="Gender" value={member.gender} />
          <Field label={member.id_type || "ID number"} value={member.id_number} />
          <Field label="Payroll number" value={member.payroll_number} />
          <Field label="Joined" value={fmtDate(member.created_at)} />
          {member.exit_date && <Field label="Exit date" value={fmtDate(member.exit_date)} />}
        </Section>

        <div className="space-y-4">
          <Section
            icon={Mail}
            title="Sign-in"
            description="Send a fresh activation link. The person opens it, sets a password and can then sign in. It also works if they forgot their password."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" onClick={sendLink} disabled={!member.email || sending}>
                Send activation link
              </Button>
              <span className="text-xs text-stone-500">
                {member.email ? `Goes to ${member.email}` : "No email on file. Add one in the admin portal first."}
              </span>
            </div>
            <PortalAddressWarning className="mt-3" />
          </Section>

          <Section icon={Shield} title="Roles" description="What this person can do: member, SACCO admin or staff.">
            <Button size="sm" variant="outline" onClick={() => setRoleModal(true)}>
              Change roles
            </Button>
            <StaffAccessNote member={member} />
          </Section>
        </div>
      </div>

      <UpdateMemberRole isOpen={roleModal} onClose={() => setRoleModal(false)} refetchMember={refetchAll} member={member} />
    </SubPage>
  );
}
