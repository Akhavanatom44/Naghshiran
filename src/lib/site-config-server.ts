import { cache } from "react";
import { getRawDb } from "@/db";
import { DEFAULT_CONFIG, mergeConfig, type SiteConfig } from "@/lib/site-config";

const KEY = "site_config";

/** Read once per request even though the layout and the page both ask for it. */
export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  try {
    const db = await getRawDb();
    const row = await db.prepare("SELECT value FROM app_settings WHERE key = ?").bind(KEY).first<{ value: string }>();
    return row?.value ? mergeConfig(JSON.parse(row.value)) : DEFAULT_CONFIG;
  } catch {
    return DEFAULT_CONFIG;
  }
});

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const db = await getRawDb();
  await db
    .prepare("INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(KEY, JSON.stringify(config))
    .run();
}
