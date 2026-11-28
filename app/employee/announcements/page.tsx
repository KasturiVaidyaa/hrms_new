import React from "react";
import AnnouncementsContent from "@/components/employee/announcements-content";

export const metadata = {
  title: "Announcements — Employee — HRMS",
  description: "Company announcements, newest first.",
};

export default function EmployeeAnnouncementsPage() {
  return <AnnouncementsContent />;
}
