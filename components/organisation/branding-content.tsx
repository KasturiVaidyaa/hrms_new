"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import OrgTabs from "./org-tabs";
import Toast from "./toast";

interface LogoFile {
  name: string;
  url: string;
}

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/svg+xml"];

export default function BrandingContent() {
  const [fullLogo, setFullLogo] = useState<LogoFile | null>(null);
  const [squareIcon, setSquareIcon] = useState<LogoFile | null>(null);
  const [brandColor, setBrandColor] = useState("#6366F1");
  const [hexInput, setHexInput] = useState("#6366F1");
  const [subdomain, setSubdomain] = useState("acmecorp");
  const [toast, setToast] = useState({ visible: false, message: "", type: "success" as "success" | "error" });

  const closeToast = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  // Release any object URLs still held when the page unmounts.
  const latest = useRef<{ full: LogoFile | null; square: LogoFile | null }>({ full: null, square: null });
  latest.current = { full: fullLogo, square: squareIcon };
  useEffect(() => {
    return () => {
      const { full, square } = latest.current;
      if (full) URL.revokeObjectURL(full.url);
      if (square) URL.revokeObjectURL(square.url);
    };
  }, []);

  const replaceLogo =
    (setter: React.Dispatch<React.SetStateAction<LogoFile | null>>, current: LogoFile | null) =>
    (next: LogoFile | null) => {
      if (current) URL.revokeObjectURL(current.url);
      setter(next);
    };

  const showError = (message: string) => setToast({ visible: true, message, type: "error" });

  const handleColorChange = (val: string) => {
    setBrandColor(val);
    setHexInput(val.toUpperCase());
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      setBrandColor(val);
    }
  };

  const handleSave = () => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(hexInput)) {
      showError("Enter a valid hex colour, e.g. #6366F1");
      return;
    }
    if (!subdomain) {
      showError("Portal subdomain cannot be empty");
      return;
    }
    setToast({ visible: true, message: "Branding updated successfully", type: "success" });
  };

  const handleCancel = () => {
    replaceLogo(setFullLogo, fullLogo)(null);
    replaceLogo(setSquareIcon, squareIcon)(null);
    setBrandColor("#6366F1");
    setHexInput("#6366F1");
    setSubdomain("acmecorp");
  };

  return (
    <OrgTabs activeTab="branding">
      {/* Logo */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-1">Logo</h2>
        <p className="text-sm text-gray-500 mb-5">
          Upload your company logo. It will appear on payslips, letters, and the employee portal.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LogoUpload
            label="Full logo"
            maxMB={2}
            value={fullLogo}
            onChange={replaceLogo(setFullLogo, fullLogo)}
            onError={showError}
          />
          <LogoUpload
            label="Square icon"
            maxMB={1}
            value={squareIcon}
            onChange={replaceLogo(setSquareIcon, squareIcon)}
            onError={showError}
            helper="Used as favicon and app icon."
          />
        </div>
      </section>

      {/* Brand colour */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-1">Brand colour</h2>
        <p className="text-sm text-gray-500 mb-5">
          This colour is used across the employee portal and email templates.
        </p>
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex items-center gap-4">
            <input
              type="color"
              value={brandColor}
              onChange={(e) => handleColorChange(e.target.value)}
              className="w-14 h-14 rounded-xl border border-gray-200 cursor-pointer p-1"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Hex value</label>
              <input
                type="text"
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                maxLength={7}
                className="w-28 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700">Preview</p>
            <div className="flex items-center gap-3">
              <div
                className="w-24 h-10 rounded-lg flex items-center justify-center text-white text-sm font-medium"
                style={{ backgroundColor: brandColor }}
              >
                Button
              </div>
              <div
                className="px-3 py-1.5 rounded-full text-xs font-medium"
                style={{ backgroundColor: brandColor + "1A", color: brandColor }}
              >
                Badge
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Employee portal address */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-800 mb-1">Employee portal address</h2>
        <p className="text-sm text-gray-500 mb-5">
          Your employees will access the portal at this address.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Portal subdomain</label>
          <div className="flex">
            <input
              type="text"
              value={subdomain}
              onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-l-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            />
            <span className="px-3 py-2 text-sm bg-gray-50 border border-l-0 border-gray-200 rounded-r-lg text-gray-500">
              .hrms.app
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            https://{subdomain}.hrms.app
          </p>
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

interface LogoUploadProps {
  label: string;
  maxMB: number;
  value: LogoFile | null;
  onChange: (file: LogoFile | null) => void;
  onError: (message: string) => void;
  helper?: string;
}

function LogoUpload({ label, maxMB, value, onChange, onError, helper }: LogoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const accept = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      onError("Unsupported file type. Use PNG, JPG or SVG.");
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      onError(`${label} must be ${maxMB}MB or smaller.`);
      return;
    }
    onChange({ name: file.name, url: URL.createObjectURL(file) });
  };

  const remove = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-2">{label}</p>
      <input
        type="file"
        ref={inputRef}
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {value ? (
        <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value.url} alt={`${label} preview`} className="w-16 h-16 object-contain rounded-lg bg-gray-50 border border-gray-100 shrink-0" />
          <span className="text-sm text-gray-700 truncate flex-1">{value.name}</span>
          <button
            type="button"
            onClick={remove}
            className="text-sm text-red-500 hover:text-red-700 shrink-0"
          >
            Remove
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            accept(e.dataTransfer.files?.[0]);
          }}
          className={`w-full border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
            dragging
              ? "border-indigo-400 bg-indigo-50/50"
              : "border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/30"
          }`}
        >
          <UploadIcon />
          <p className="text-sm text-gray-600 mt-2">Click to upload or drag and drop</p>
          <p className="text-xs text-gray-400 mt-1">PNG, JPG or SVG. Max {maxMB}MB.</p>
        </button>
      )}
      {helper && <p className="text-xs text-gray-400 mt-2">{helper}</p>}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-gray-400">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}
