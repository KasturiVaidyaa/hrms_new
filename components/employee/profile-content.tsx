"use client";

import React, { useState } from "react";
import Modal from "@/components/organisation/modal";
import Toast from "@/components/organisation/toast";
import { ClockIcon, MailIcon, UsersIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import { formatLongDate, getInitials } from "@/lib/format";
import EmployeeShell from "./employee-shell";
import { TextInput } from "./form-controls";
import { useEmployee } from "./employee-context";
import { BriefcaseIcon, KeyIcon, MapPinIcon, PencilIcon, ShieldLockIcon } from "./employee-icons";

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">{label}</p>
      <p className="text-[14px] font-medium text-gray-900 mt-1">{value}</p>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfileContent() {
  const { profile, updateProfile, markPasswordChanged } = useEmployee();
  const { toast, show, close } = useToast();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", address: "", location: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});

  const openEdit = () => {
    setForm({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
      address: profile.address,
      location: profile.location,
    });
    setErrors({});
    setEditOpen(true);
  };

  const saveProfile = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address";
    if (!/^\+?[\d\s-]{8,16}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
    if (!form.address.trim()) e.address = "Address is required";
    setErrors(e);
    if (Object.keys(e).length) return;
    updateProfile({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      location: form.location.trim() || profile.location,
    });
    setEditOpen(false);
    show("Profile updated successfully");
  };

  const openPassword = () => {
    setPw({ current: "", next: "", confirm: "" });
    setPwErrors({});
    setPwOpen(true);
  };

  const savePassword = () => {
    const e: Record<string, string> = {};
    if (!pw.current) e.current = "Enter your current password";
    if (pw.next.length < 8 || !/[A-Za-z]/.test(pw.next) || !/\d/.test(pw.next)) {
      e.next = "Use at least 8 characters, including a letter and a number";
    } else if (pw.next === pw.current) {
      e.next = "The new password must be different from the current one";
    }
    if (!pw.confirm) e.confirm = "Confirm your new password";
    else if (pw.confirm !== pw.next) e.confirm = "Passwords do not match";
    setPwErrors(e);
    if (Object.keys(e).length) return;
    // TODO: call the change-password API (the current password is not verified in the mock).
    markPasswordChanged();
    setPwOpen(false);
    show("Password changed successfully");
  };

  const cardClass = "rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]";
  const setF = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <EmployeeShell activePath="" title="My Profile">
      {/* Header card */}
      <section className={`${cardClass} p-5 flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-5">
          <div className="w-[68px] h-[68px] rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xl font-semibold shrink-0">
            {getInitials(profile.fullName)}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{profile.fullName}</h1>
            <p className="flex items-center gap-2 mt-1 text-xs text-gray-500">
              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-medium">{profile.accountRole}</span>
              <span>• {profile.department}</span>
            </p>
            <p className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1.5"><MapPinIcon size={12} />{profile.location}</span>
              <span className="inline-flex items-center gap-1.5"><MailIcon size={12} />{profile.email}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openEdit}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors"
        >
          <PencilIcon size={14} />
          Edit Profile
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <section className={`${cardClass} p-5`}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-5">
            <BriefcaseIcon size={15} className="text-brand-600" />
            Personal Information
          </h2>
          <div className="space-y-5">
            <Info label="Full name" value={profile.fullName} />
            <Info label="Email address" value={profile.email} />
            <Info label="Phone number" value={profile.phone} />
            <Info label="Address" value={profile.address} />
          </div>
        </section>
        <section className={`${cardClass} p-5`}>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-5">
            <BriefcaseIcon size={15} className="text-brand-600" />
            Professional Information
          </h2>
          <div className="space-y-5">
            <Info label="Employee ID" value={profile.id} />
            <Info label="Department" value={profile.department} />
            <Info label="Role" value={profile.jobTitle} />
            <Info label="Joining date" value={formatLongDate(profile.joiningDate)} />
          </div>
        </section>
      </div>

      <section className={`${cardClass} px-5 py-4 mt-4 flex flex-wrap items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <ShieldLockIcon size={18} className="text-brand-600" />
          <div>
            <p className="text-sm font-medium text-gray-900">Security</p>
            <p className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
              Password: <span className="tracking-widest">* * * * * * * *</span>
              <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-medium">Updated {profile.passwordUpdated}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openPassword}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          <KeyIcon size={14} />
          Change Password
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <section className={`${cardClass} px-5 py-4 flex items-center gap-4`}>
          <ClockIcon size={18} className="text-brand-600" />
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Experience</p>
            <p className="text-[15px] font-semibold text-gray-900 mt-0.5">{profile.experience}</p>
          </div>
        </section>
        <section className={`${cardClass} px-5 py-4 flex items-center gap-4`}>
          <UsersIcon size={18} className="text-brand-600" />
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">Reporting to</p>
            <p className="text-[15px] font-semibold text-gray-900 mt-0.5">{profile.reportingTo}</p>
          </div>
        </section>
      </div>

      {/* Edit profile */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Profile"
        footer={
          <>
            <button type="button" onClick={() => setEditOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={saveProfile} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
              Save changes
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <TextInput label="Full name" value={form.fullName} onChange={setF("fullName")} error={errors.fullName} />
          <TextInput label="Email address" type="email" value={form.email} onChange={setF("email")} error={errors.email} />
          <TextInput label="Phone number" type="tel" value={form.phone} onChange={setF("phone")} error={errors.phone} />
          <TextInput label="Location" value={form.location} onChange={setF("location")} optional />
          <TextInput label="Address" value={form.address} onChange={setF("address")} error={errors.address} />
          <p className="text-xs text-gray-400">Employee ID, department, role and joining date are managed by HR.</p>
        </div>
      </Modal>

      {/* Change password */}
      <Modal
        open={pwOpen}
        onClose={() => setPwOpen(false)}
        title="Change Password"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setPwOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Cancel
            </button>
            <button type="button" onClick={savePassword} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700">
              Update password
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <TextInput label="Current password" type="password" value={pw.current} onChange={(v) => setPw((p) => ({ ...p, current: v }))} error={pwErrors.current} />
          <TextInput label="New password" type="password" value={pw.next} onChange={(v) => setPw((p) => ({ ...p, next: v }))} error={pwErrors.next} />
          <TextInput label="Confirm new password" type="password" value={pw.confirm} onChange={(v) => setPw((p) => ({ ...p, confirm: v }))} error={pwErrors.confirm} />
        </div>
      </Modal>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
