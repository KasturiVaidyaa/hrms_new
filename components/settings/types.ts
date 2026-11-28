export interface SettingRow {
  label: string;
  info: string;
  /** Whether the info should show a warning/incomplete style */
  incomplete?: boolean;
  /** Destination page. Rows without one render as "Coming soon" placeholders. */
  href?: string;
  /** The page exists but is a placeholder. Shows a "Coming soon" tag instead of the chevron. */
  comingSoon?: boolean;
}

export interface SettingsCardData {
  title: string;
  rows: SettingRow[];
}

