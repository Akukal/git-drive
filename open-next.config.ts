import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Konfigurasi dasar OpenNext untuk Cloudflare Workers.
// Incremental cache (R2/KV) belum dipakai karena GitDrive
// tidak menggunakan ISR; semua halaman dashboard bersifat dinamis.
export default defineCloudflareConfig();
