"use client";

import React, { useState, useCallback } from "react";
import OrgTabs from "./org-tabs";
import FormField from "./form-field";
import SelectField from "./select-field";
import Toast from "./toast";

const initialState = {
  companyName: "Acme Corp Pvt. Ltd.",
  legalName: "Acme Corporation Private Limited",
  email: "hr@acmecorp.in",
  phone: "+91 80 4567 8901",
  website: "https://acmecorp.in",
  industry: "Technology",
  address1: "42, MG Road, Indiranagar",
  address2: "Landmark Tower, 5th Floor",
  city: "Bangalore",
  state: "Karnataka",
  pincode: "560038",
  country: "India",
  timezone: "Asia/Kolkata (IST)",
  dateFormat: "DD/MM/YYYY",
  currency: "INR (₹)",
  financialYearStarts: "April",
  multipleBranches: true,
};

export default function ProfileContent() {
  const [form, setForm] = useState(initialState);
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const set = (key: keyof typeof form) => (val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleCancel = () => setForm(initialState);
  const handleSave = () =>
    setToast({ visible: true, message: "Profile updated successfully", type: "success" });
  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  return (
    <OrgTabs activeTab="profile">
      {/* Company details */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Company details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Company name" value={form.companyName} onChange={set("companyName")} />
          <FormField label="Legal name" value={form.legalName} onChange={set("legalName")} />
          <FormField label="Email" value={form.email} onChange={set("email")} type="email" />
          <FormField label="Phone" value={form.phone} onChange={set("phone")} type="tel" />
          <FormField label="Website" value={form.website} onChange={set("website")} type="url" />
          <SelectField
            label="Industry"
            value={form.industry}
            onChange={set("industry")}
            options={[
              { value: "Technology", label: "Technology" },
              { value: "Finance", label: "Finance" },
              { value: "Healthcare", label: "Healthcare" },
              { value: "Manufacturing", label: "Manufacturing" },
              { value: "Retail", label: "Retail" },
              { value: "Education", label: "Education" },
              { value: "Other", label: "Other" },
            ]}
          />
        </div>
      </section>

      {/* Address */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Address</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Address line 1" value={form.address1} onChange={set("address1")} />
          <FormField label="Address line 2" value={form.address2} onChange={set("address2")} />
          <FormField label="City" value={form.city} onChange={set("city")} />
          <SelectField
            label="State"
            value={form.state}
            onChange={set("state")}
            options={["Karnataka", "Maharashtra", "Delhi", "Tamil Nadu", "Telangana", "Others"].map(
              (s) => ({ value: s, label: s })
            )}
          />
          <FormField label="Pincode" value={form.pincode} onChange={set("pincode")} />
          <SelectField
            label="Country"
            value={form.country}
            onChange={set("country")}
            options={["India", "United States", "United Kingdom", "Others"].map((c) => ({
              value: c,
              label: c,
            }))}
          />
        </div>
      </section>

      {/* Regional settings */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-4">Regional settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SelectField
            label="Timezone"
            value={form.timezone}
            onChange={set("timezone")}
            options={[
              { value: "Asia/Kolkata (IST)", label: "Asia/Kolkata (IST)" },
              { value: "America/New_York (EST)", label: "America/New_York (EST)" },
              { value: "Europe/London (GMT)", label: "Europe/London (GMT)" },
              { value: "Asia/Dubai (GST)", label: "Asia/Dubai (GST)" },
            ]}
          />
          <SelectField
            label="Date format"
            value={form.dateFormat}
            onChange={set("dateFormat")}
            options={["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((f) => ({
              value: f,
              label: f,
            }))}
          />
          <SelectField
            label="Currency"
            value={form.currency}
            onChange={set("currency")}
            options={[
              { value: "INR (₹)", label: "INR (₹)" },
              { value: "USD ($)", label: "USD ($)" },
              { value: "GBP (£)", label: "GBP (£)" },
              { value: "EUR (€)", label: "EUR (€)" },
            ]}
          />
          <SelectField
            label="Financial year starts"
            value={form.financialYearStarts}
            onChange={set("financialYearStarts")}
            options={[
              "January","February","March","April","May","June",
              "July","August","September","October","November","December",
            ].map((m) => ({ value: m, label: m }))}
          />
        </div>
      </section>

      {/* Multiple branches */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-gray-800">Multiple branches</h2>
            <p className="text-sm text-gray-500 mt-0.5">
              Enable this to manage employees across multiple office branches.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setForm((p) => ({ ...p, multipleBranches: !p.multipleBranches }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              form.multipleBranches ? "bg-indigo-600" : "bg-gray-300"
            }`}
            role="switch"
            aria-checked={form.multipleBranches}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                form.multipleBranches ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </section>

      {/* Footer */}
      <div className="flex justify-end gap-3 pt-2 pb-4">
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Save changes
        </button>
      </div>

      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={closeToast} />
    </OrgTabs>
  );
}
