import React, { Suspense } from "react";
import SwitchRoleContent from "@/components/layout/switch-role-content";

export const metadata = { title: "Switch view — HRMS" };

export default function SwitchRolePage() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <SwitchRoleContent />
    </Suspense>
  );
}
