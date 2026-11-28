import React from "react";
import ComingSoonPage from "@/components/layout/coming-soon-page";

export const metadata = { title: "Announcement — HRMS" };

export default function Page() {
  return <ComingSoonPage activePath="/announcement" title="Announcement" message="Create and manage company announcements here." />;
}
