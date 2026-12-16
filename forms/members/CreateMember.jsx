"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/page-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAxiosAuth from "@/hooks/authentication/useAxiosAuth";
import { addMember } from "@/services/members";
import { Field, Form, Formik } from "formik";
import { useRouter, usePathname } from "next/navigation";
import React, { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import DynamicAttributeFields from "@/components/members/DynamicAttributeFields";

function CreateMember({ closeModal, openModal }) {
  const [loading, setLoading] = useState(false);
  const token = useAxiosAuth();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Dialog open={openModal} onOpenChange={closeModal}>
      <DialogContent className="w-full h-auto sm:h-auto p-4 sm:p-6 bg-white overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold ">
            Create New Member
          </DialogTitle>
          <p className="text-xs text-stone-500">
            Staff who don&apos;t save with the SACCO (an external auditor, a Corban onboarding helper) aren&apos;t members: add them on{" "}
            <Link href="/superuser/staff" className="underline" onClick={closeModal}>Staff &amp; roles</Link>. A member who also works for the SACCO is added here, then given staff access from their page.
          </p>
        </DialogHeader>

        <Formik
          initialValues={{
            first_name: "",
            middle_name: "",
            last_name: "",
            email: "",
            payroll_number: "",
            phone: "",
            gender: "",
            member_no: "",
          }}
          onSubmit={async (values) => {
            try {
              setLoading(true);
              const response = await addMember(values, token);
              toast?.success("Member created successfully!");
              closeModal();
              // refetchMembers();
              router.push(`/superuser/members/${response?.data?.member_no}`);
            } catch (error) {
              toast?.error("Failed to create member!");
            } finally {
              setLoading(false);
            }
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label
                    htmlFor="member_no"
                    className="font-medium"
                  >
                    Member No (Optional)
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="member_no"
                    id="member_no"
                    placeholder="e.g. SCS-001"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="first_name"
                    className="font-medium"
                  >
                    First Name
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="first_name"
                    id="first_name"
                    placeholder="John"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="middle_name"
                    className="font-medium"
                  >
                    Middle Name (Optional)
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="middle_name"
                    id="middle_name"
                    placeholder="Paul"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="last_name"
                    className="font-medium"
                  >
                    Last Name
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="last_name"
                    id="last_name"
                    placeholder="Doe"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="gender"
                    className="font-medium"
                  >
                    Gender
                  </Label>
                  <Field
                    as="select"
                    name="gender"
                    id="gender"
                    className="w-full border border-stone-300 rounded px-3 py-2 text-base focus:ring-2   transition-colors"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </Field>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="payroll_number"
                    className="font-medium"
                  >
                    Payroll Number (Optional)
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="payroll_number"
                    id="payroll_number"
                    placeholder="e.g. 12345"
                    className="border-stone-300 rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="phone"
                    className="font-medium"
                  >
                    Phone
                  </Label>
                  <Field
                    as={Input}
                    type="text"
                    name="phone"
                    id="phone"
                    placeholder="254700000000"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="email"
                    className="font-medium"
                  >
                    Email
                  </Label>
                  <Field
                    as={Input}
                    type="email"
                    name="email"
                    id="email"
                    placeholder="jdoe@example.com"
                    className="border-stone-300   rounded text-base py-2"
                  />
                </div>
                <DynamicAttributeFields values={values} setFieldValue={setFieldValue} />
              </div>
              <DialogFooter className="flex flex-col sm:flex-row gap-3 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button variant="outline"
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create Member"}
                </Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}

export default CreateMember;
