"use client";

import React, { useMemo, useRef, useState } from "react";
import Toast from "@/components/organisation/toast";
import ActionMenu from "@/components/organisation/action-menu";
import ConfirmDialog from "@/components/organisation/confirm-dialog";
import Modal from "@/components/organisation/modal";
import FilterSelect from "@/components/payroll/filter-select";
import PayrollStatusBadge from "@/components/payroll/payroll-status-badge";
import DataTable, { type Column } from "@/components/payroll/data-table";
import { DownloadIcon, EyeIcon, FileIcon, FilterIcon, XIcon } from "@/components/payroll/payroll-icons";
import { useToast } from "@/components/payroll/use-toast";
import { downloadPdf } from "@/lib/download";
import { formatMonthDay } from "@/lib/format";
import EmployeeShell from "./employee-shell";
import { useEmployee } from "./employee-context";
import { FolderIcon, GridIcon, ListIcon, UploadCloudIcon } from "./employee-icons";
import { FOLDER_FILE_COUNTS, SHARED_FOLDERS } from "./employee.mock";
import type { DocumentCategory, EmployeeDocument, SharedFolder } from "./employee.types";

type TabKey = "all" | DocumentCategory;

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All Documents" },
  { key: "personal", label: "Personal" },
  { key: "company", label: "Company" },
  { key: "policy", label: "Policy" },
];

const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 5 * 1024 * 1024;

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function saveDocument(doc: EmployeeDocument) {
  if (!doc.file) return;
  if (doc.file.url) {
    const a = document.createElement("a");
    a.href = doc.file.url;
    a.download = doc.file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  // Sample documents have no real file yet. TODO: download from the documents API.
  downloadPdf(doc.file.name.replace(/\.[^.]+$/, "") + ".pdf", doc.name, [
    "Sample document generated for the employee portal demo.",
    `Document: ${doc.name}`,
    `Uploaded: ${doc.uploadDate ?? "-"}`,
  ]);
}

// ───────────────────────── upload modal ─────────────────────────

function UploadModal({
  doc,
  onClose,
  onUpload,
}: {
  doc: EmployeeDocument | null;
  onClose: () => void;
  onUpload: (doc: EmployeeDocument, file: File) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setFile(null);
    setError("");
    setDragging(false);
  };

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setFile(null);
      setError("Unsupported file type. Please upload a PDF, JPG or PNG file.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setFile(null);
      setError(`File is too large (${formatSize(f.size)}). The maximum size is 5 MB.`);
      return;
    }
    setError("");
    setFile(f);
  };

  const close = () => {
    reset();
    onClose();
  };

  return (
    <Modal open={doc !== null} onClose={close} title={doc ? `Upload ${doc.name}` : "Upload document"} size="md">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
        className="hidden"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files?.[0]);
        }}
        className={`rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
          dragging ? "border-brand-400 bg-brand-50" : "border-brand-200 bg-brand-50/40"
        }`}
      >
        <UploadCloudIcon size={30} className="mx-auto text-brand-600" />
        <p className="text-sm font-semibold text-gray-800 mt-3">Drag &amp; drop your file here</p>
        <p className="text-xs text-gray-500 mt-1">
          or{" "}
          <button type="button" onClick={() => inputRef.current?.click()} className="font-medium text-brand-700 hover:underline">
            click to browse
          </button>
        </p>
        <div className="flex justify-center gap-2 mt-4">
          {["PDF", "JPG", "PNG"].map((t) => (
            <span key={t} className="px-2 py-0.5 text-[10px] text-gray-500 bg-white border border-gray-200 rounded">
              {t}
            </span>
          ))}
        </div>
        <p className="text-[10px] text-gray-400 mt-2">Max size 5 MB</p>
      </div>

      {file && (
        <div className="flex items-center justify-between gap-3 mt-3 rounded-lg border border-gray-200 px-3 py-2">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-gray-800 truncate">{file.name}</p>
            <p className="text-[11px] text-gray-400">{formatSize(file.size)}</p>
          </div>
          <button type="button" onClick={() => setFile(null)} aria-label="Remove selected file" className="text-gray-400 hover:text-gray-700">
            <XIcon size={14} />
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-red-600 mt-3">
          {error}
        </p>
      )}

      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          disabled={!file}
          onClick={() => {
            if (doc && file) {
              onUpload(doc, file);
              reset();
            }
          }}
          className="w-full px-4 py-2.5 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Upload
        </button>
        <button type="button" onClick={close} className="w-full px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </Modal>
  );
}

// ───────────────────────── preview modal ─────────────────────────

function PreviewModal({ doc, onClose }: { doc: EmployeeDocument | null; onClose: () => void }) {
  const file = doc?.file;
  return (
    <Modal
      open={doc !== null && !!file}
      onClose={onClose}
      title={doc?.name ?? "Preview"}
      size="lg"
      footer={
        doc && (
          <>
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              Close
            </button>
            <button type="button" onClick={() => saveDocument(doc)} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 inline-flex items-center gap-2">
              <DownloadIcon size={15} />
              Download
            </button>
          </>
        )
      }
    >
      {file?.url && file.type.startsWith("image/") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={file.url} alt={doc?.name} className="max-h-[60vh] mx-auto rounded-lg border border-gray-100" />
      ) : file?.url && file.type === "application/pdf" ? (
        <iframe src={file.url} title={doc?.name} className="w-full h-[60vh] rounded-lg border border-gray-100" />
      ) : (
        <div className="rounded-xl bg-gray-50 border border-gray-100 py-14 text-center">
          <FileIcon size={36} className="mx-auto text-gray-300" />
          <p className="text-sm font-medium text-gray-800 mt-3">{file?.name}</p>
          <p className="text-xs text-gray-500 mt-1">{file ? formatSize(file.size) : ""}</p>
          <p className="text-xs text-gray-400 mt-3">Preview isn&apos;t available for sample documents. Use Download to open it.</p>
        </div>
      )}
    </Modal>
  );
}

// ───────────────────────── folder modal ─────────────────────────

function FolderModal({ folder, onClose }: { folder: SharedFolder | null; onClose: () => void }) {
  return (
    <Modal open={folder !== null} onClose={onClose} title={folder?.name ?? "Folder"}>
      <p className="text-xs text-gray-500 mb-3">
        {folder ? `${FOLDER_FILE_COUNTS[folder.id] ?? folder.files.length} files • ${folder.sharedWith}` : ""}
      </p>
      <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
        {folder?.files.map((f) => (
          <li key={f.name} className="flex items-center justify-between gap-3 px-3 py-2.5">
            <span className="flex items-center gap-2.5 min-w-0">
              <FileIcon size={15} className="text-brand-600 shrink-0" />
              <span className="min-w-0">
                <span className="block text-[13px] text-gray-800 truncate">{f.name}</span>
                <span className="block text-[11px] text-gray-400">{formatSize(f.size)}</span>
              </span>
            </span>
            <button
              type="button"
              aria-label={`Download ${f.name}`}
              onClick={() => downloadPdf(f.name.replace(/\.[^.]+$/, "") + ".pdf", f.name, ["Sample shared document for the employee portal demo."])}
              className="text-gray-400 hover:text-brand-700"
            >
              <DownloadIcon size={15} />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

// ───────────────────────── page ─────────────────────────

export default function DocumentsContent() {
  const { documents, uploadDocument, removeDocument } = useEmployee();
  const { toast, show, close } = useToast();

  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [uploadTarget, setUploadTarget] = useState<EmployeeDocument | null>(null);
  const [previewTarget, setPreviewTarget] = useState<EmployeeDocument | null>(null);
  const [removeTarget, setRemoveTarget] = useState<EmployeeDocument | null>(null);
  const [folder, setFolder] = useState<SharedFolder | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((d) => {
      if (tab !== "all" && d.category !== tab) return false;
      if (statusFilter === "none" && d.file) return false;
      if (statusFilter !== "all" && statusFilter !== "none" && d.status !== statusFilter) return false;
      if (q && !d.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [documents, tab, query, statusFilter]);

  const actions = (d: EmployeeDocument) =>
    d.file ? (
      <div className="flex items-center justify-end gap-3 text-gray-400">
        <button type="button" aria-label={`Preview ${d.name}`} onClick={() => setPreviewTarget(d)} className="hover:text-brand-700">
          <EyeIcon size={15} />
        </button>
        <button
          type="button"
          aria-label={`Download ${d.name}`}
          onClick={() => {
            saveDocument(d);
            show(`${d.name} downloaded`);
          }}
          className="hover:text-brand-700"
        >
          <DownloadIcon size={15} />
        </button>
        <ActionMenu
          items={[
            { label: "Replace file", onClick: () => setUploadTarget(d) },
            { label: "Remove file", onClick: () => setRemoveTarget(d), variant: "danger" },
          ]}
        />
      </div>
    ) : (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setUploadTarget(d)}
          className="px-3 py-1 text-[12px] font-medium text-brand-700 bg-brand-50 rounded-full hover:bg-brand-100"
        >
          Browse files
        </button>
      </div>
    );

  const columns: Column<EmployeeDocument>[] = [
    {
      key: "name",
      header: "Document name",
      cell: (d) => (
        <span className="inline-flex items-center gap-3 font-medium text-gray-800">
          <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
            <FileIcon size={15} />
          </span>
          {d.name}
        </span>
      ),
    },
    { key: "date", header: "Upload date", cell: (d) => <span className="text-gray-500 text-[12px]">{d.uploadDate ? formatMonthDay(d.uploadDate) : "—"}</span> },
    { key: "status", header: "Status", cell: (d) => (d.status ? <PayrollStatusBadge status={d.status} /> : <span className="text-gray-400">–</span>) },
    { key: "actions", header: "Actions", headerClassName: "text-right", cell: actions },
  ];

  return (
    <EmployeeShell
      activePath="/employee/documents"
      search={{ placeholder: "Search Documents...", value: query, onChange: setQuery }}
    >
      <h1 className="text-[28px] leading-tight font-semibold text-gray-900">Documents</h1>
      <p className="text-xs text-gray-500 mt-1">Manage and organize your personal and organization documents</p>

      <section className="mt-5 rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-1" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`px-3.5 py-1.5 text-[13px] font-medium rounded-full transition-colors ${
                  tab === t.key ? "bg-brand-100 text-brand-700" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((o) => !o)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-[13px] font-medium border rounded-lg transition-colors ${
                filterOpen || statusFilter !== "all" ? "bg-brand-50 border-brand-200 text-brand-700" : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <FilterIcon size={14} />
              Filter
            </button>
            <div className="inline-flex p-0.5 border border-gray-200 rounded-lg" role="group" aria-label="View">
              {(
                [
                  ["list", <ListIcon key="l" size={14} />, "List view"],
                  ["grid", <GridIcon key="g" size={14} />, "Grid view"],
                ] as const
              ).map(([key, icon, label]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={view === key}
                  aria-label={label}
                  onClick={() => setView(key)}
                  className={`p-1.5 rounded-md ${view === key ? "bg-brand-100 text-brand-700" : "text-gray-400 hover:text-gray-700"}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filterOpen && (
          <div className="flex items-end gap-3 px-4 pb-3">
            <FilterSelect
              label="Status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "submitted", label: "Submitted" },
                { value: "viewed", label: "Viewed" },
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "none", label: "Not uploaded" },
              ]}
              className="w-48"
            />
            <button type="button" onClick={() => setStatusFilter("all")} className="px-2 py-2 text-[13px] font-medium text-gray-600 hover:text-gray-900">
              Clear
            </button>
          </div>
        )}

        {view === "list" ? (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(d) => d.id}
            pageSize={8}
            noun="documents"
            emptyMessage="No documents match your filters."
            resetKey={`${tab}|${query}|${statusFilter}`}
            minWidth={620}
          />
        ) : rows.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm text-gray-400 border-t border-gray-100">No documents match your filters.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 p-4 border-t border-gray-100">
            {rows.map((d) => (
              <div key={d.id} className="rounded-xl border border-gray-100 p-4">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                    <FileIcon size={16} />
                  </span>
                  {d.status ? <PayrollStatusBadge status={d.status} /> : <span className="text-gray-400 text-xs">Not uploaded</span>}
                </div>
                <p className="text-[13px] font-semibold text-gray-800 mt-3">{d.name}</p>
                <p className="text-[11px] text-gray-400">{d.uploadDate ? formatMonthDay(d.uploadDate) : "—"}</p>
                <div className="mt-3">{actions(d)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <h2 className="text-lg font-semibold text-gray-900 mt-7 mb-3">Shared Folders</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SHARED_FOLDERS.map((f) => (
          <div key={f.id} className="relative rounded-2xl bg-white border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-5 hover:border-brand-200 transition-colors">
            <button type="button" onClick={() => setFolder(f)} className="block w-full text-left" aria-label={`Open folder ${f.name}`}>
              <span className="w-9 h-9 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
                <FolderIcon size={17} />
              </span>
              <p className="text-[13px] font-semibold text-gray-900 mt-5">{f.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">
                {FOLDER_FILE_COUNTS[f.id] ?? f.files.length} files • {f.sharedWith}
              </p>
            </button>
            <div className="absolute top-3 right-3">
              <ActionMenu
                items={[
                  { label: "Open folder", onClick: () => setFolder(f) },
                  {
                    label: "Copy link",
                    onClick: () => {
                      navigator.clipboard?.writeText(`${window.location.origin}/employee/documents#${f.id}`);
                      show("Folder link copied");
                    },
                  },
                ]}
              />
            </div>
          </div>
        ))}
      </div>

      <UploadModal
        doc={uploadTarget}
        onClose={() => setUploadTarget(null)}
        onUpload={(d, file) => {
          uploadDocument(d.id, file);
          setUploadTarget(null);
          show(`${d.name} uploaded successfully`);
        }}
      />
      <PreviewModal doc={previewTarget} onClose={() => setPreviewTarget(null)} />
      <FolderModal folder={folder} onClose={() => setFolder(null)} />
      <ConfirmDialog
        open={removeTarget !== null}
        title="Remove file"
        message={removeTarget ? `Remove the uploaded file for "${removeTarget.name}"? You can upload it again later.` : ""}
        confirmLabel="Remove"
        onConfirm={() => {
          if (removeTarget) {
            removeDocument(removeTarget.id);
            show(`File removed from ${removeTarget.name}`);
          }
          setRemoveTarget(null);
        }}
        onCancel={() => setRemoveTarget(null)}
      />
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </EmployeeShell>
  );
}
