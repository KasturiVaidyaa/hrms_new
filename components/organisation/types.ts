export interface Branch {
  id: string;
  name: string;
  code: string;
  city: string;
  branchAdmin: string;
  employees: number;
  status: "active" | "inactive";
}

export interface WorkLocation {
  id: string;
  name: string;
  branch: string;
  address: string;
  geoFenceRadius: number;
  employees: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  branchAccess: string;
  lastActive: string;
  status: "active" | "inactive" | "pending";
}

export interface Role {
  id: string;
  name: string;
  type: "system" | "custom";
  users: number;
  description: string;
  locked: boolean;
}

export interface BranchAdmin {
  id: string;
  branch: string;
  admin: string;
  payrollRunsThisMonth: number;
  openDrafts: number;
}

export interface Permission {
  module: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export type OrganisationTab =
  | "profile"
  | "branding"
  | "branches"
  | "branch-admins"
  | "work-locations"
  | "users"
  | "roles";
