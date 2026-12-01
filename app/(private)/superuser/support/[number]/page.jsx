"use client";

import { useParams } from "next/navigation";
import TicketView from "@/components/support/TicketView";

export default function SupportTicketPage() {
  const { number } = useParams();
  return (
    <div>
      <TicketView number={number} />
    </div>
  );
}
