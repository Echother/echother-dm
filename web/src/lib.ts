import PocketBase from "pocketbase";

// PocketBase sirve este panel, así que la API está en el mismo dominio.
export const pb = new PocketBase(window.location.origin);
pb.autoCancellation(false);

export async function api<T = any>(path: string, method = "GET", body?: unknown): Promise<T> {
  return pb.send<T>(path, { method, body: body ? JSON.stringify(body) : undefined, headers: { "content-type": "application/json" } });
}

export type Status = {
  app: {
    ig_app_id: string; config_id: string; login_mode: "unified" | "instagram";
    has_secret: boolean;
    verify_token: string;
    public_url: string;
    api_version: string;
    per_hour: number;
    per_minute: number;
    webhook_url: string;
    redirect_uri: string;
    privacy_url: string;
    deletion_url: string;
  };
  account: null | { username: string; name: string; picture: string; ig_user_id: string; token_expires: number; connected_at: number };
  queue: { pending: number; budget_now: number };
  dry_run: boolean;
};

export type Automation = {
  id: string;
  name: string;
  active: boolean;
  media_ids: string[] | null;
  media_preview: { id: string; thumb: string; caption: string }[] | null;
  keywords: string[] | null;
  match_any: boolean;
  public_replies: string[] | null;
  opening_text: string;
  opening_button: string;
  require_follow: boolean;
  follow_text: string;
  follow_button: string;
  link_text: string;
  link_button: string;
  link_url: string;
  skip_repeat: boolean;
  stat_comments: number;
  stat_dms: number;
  stat_clicks: number;
  stat_links: number;
  created: string;
};

export type Media = {
  id: string;
  caption?: string;
  media_type: string;
  media_product_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
};

export function errMsg(e: any): string {
  return e?.response?.message || e?.message || "Algo salió mal";
}

export function fmtDate(s: string | number) {
  if (!s) return "";
  const d = new Date(typeof s === "string" ? s.replace(" ", "T") : s);
  return d.toLocaleString("es", { dateStyle: "short", timeStyle: "short" });
}
