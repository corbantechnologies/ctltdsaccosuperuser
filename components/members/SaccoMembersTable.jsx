"use client";

import { useRouter, usePathname } from "next/navigation";
import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { CheckCircle, Clock, Search } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import { sendActivationLink } from "@/services/members";
import { confirmToast } from "@/lib/confirm-toast";

const getPageNumbers = (currentPage, totalPages) => {
  return [currentPage];
};;;


function SaccoMembersTable({ members }) {
  const router = useRouter();
  const pathname = usePathname();
  const baseRoute = "/superuser/members";
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;
  const token = useAxiosAuth();
  const [sendingFor, setSendingFor] = useState(null);

  const sendLink = async (member) => {
    if (!(await confirmToast(`Send a new activation link to ${member.first_name} ${member.last_name} (${member.email})?`))) return;
    setSendingFor(member.member_no);
    try {
      const res = await sendActivationLink(member.member_no, token);
      toast.success(res?.detail || "Activation link sent.");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not send the link.");
    } finally {
      setSendingFor(null);
    }
  };

  // Filter members by search term and status
  const filteredMembers =
    members?.filter((member) => {
      const fullName =
        `${member?.salutation} ${member?.first_name} ${member?.last_name}`.toLowerCase();
      const matchesSearch = fullName.includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "approved" && member?.is_approved) ||
        (statusFilter === "pending" && !member?.is_approved);
      return matchesSearch && matchesStatus;
    }) || [];

  // Pagination logic
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl ">Members List</CardTitle>
      </CardHeader>
      <CardContent>
        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Label
              htmlFor="search"
              className="font-medium sr-only"
            >
              Search Members
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-500" />
              <Input
                id="search"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
                className="pl-10"
              />
            </div>
          </div>
          <div className="w-full sm:w-48">
            <Label
              htmlFor="status-filter"
              className="font-medium sr-only"
            >
              Filter by Status
            </Label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1); // Reset to first page on filter change
              }}
              className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_18%,transparent)] disabled:bg-stone-50 disabled:opacity-60"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        {/* Table */}
        {filteredMembers.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member No</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedMembers.map((member) => (
                    <TableRow key={member?.reference}>
                      <TableCell className="font-medium">
                        <Link
                          href={`${baseRoute}/${member?.member_no}`}
                        >
                          {member?.member_no}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`${baseRoute}/${member?.member_no}`}
                        >
                          {member?.first_name} {member?.last_name}
                        </Link>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            member?.is_approved ? "default" : "secondary"
                          }
                          className={
                            member?.is_approved
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-stone-200 text-stone-800"
                          }
                        >
                          {member?.is_approved ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <Clock className="h-3 w-3 mr-1" />
                          )}
                          {member?.is_approved ? "Approved" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline"
                            size="sm"
                            onClick={() => {
                              router.push(
                                `${baseRoute}/${member?.member_no}`
                              );
                            }}
                          >
                            Manage
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!member?.email || sendingFor === member?.member_no}
                            title={member?.email ? `Send a new activation link to ${member.email}` : "No email on file"}
                            onClick={() => sendLink(member)}
                          >
                            Send link
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
              <div className="text-sm text-stone-500">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, filteredMembers.length)}{" "}
                of {filteredMembers.length} members
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                {getPageNumbers(currentPage, totalPages).map((page, index) => page === "..." ? <span key={`ellipsis-${index}`} className="px-2 py-1 text-stone-400 text-sm select-none">...</span> : (((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(page)}
                      className={
                        currentPage === page
                          ? "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
                          : "border-stone-300 text-stone-900 hover:bg-stone-100"
                      }
                    >
                      {page}
                    </Button>
                  ))(page)))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <p className="text-center text-stone-500">No members found.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default SaccoMembersTable;