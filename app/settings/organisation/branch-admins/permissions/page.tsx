import React from "react";
import PermissionsContent from "@/components/organisation/permissions-content";

export const metadata = {
  title: "Permissions — Branch Admins — HRMS",
  description: "Review and manage module permissions for a role.",
};

export default async function PermissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  return <PermissionsContent initialRole={role} />;
}
