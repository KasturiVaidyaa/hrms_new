import React from "react";
import ComingSoon from "@/components/employee/coming-soon";

export const metadata = { title: "My Team — HRMS" };

export default function TeamPage() {
  return <ComingSoon activePath="/employee/team" title="My Team" message="Your team directory and reporting structure will appear here." />;
}
