"use client";

import {
  Box,
  Check,
  Clock3,
  FileText,
  Folder,
  Grid2X2,
  House,
  Image as ImageIcon,
  List,
  Music2,
  Plus,
  Search,
  Star,
  Trash2,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import NewButton from "../../../components/NewButton";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "../page.module.css";

const extensions = [
  { name: ".jpg", count: 84 },
  { name: ".pdf", count: 96 },
  { name: ".docx", count: 58 },
  { name: ".png", count: 31 },
  { name: ".xlsx", count: 40 },
  { name: ".zip", count: 14 },
  { name: ".pptx", count: 12 },
  { name: ".heic", count: 9 },
  { name: ".json", count: 9 },
  { name: ".m4a", count: 7 },
  { name: ".mp4", count: 8 },
  { name: ".md", count: 8 },
  { name: ".txt", count: 8 },
  { name: ".mp3", count: 5 },
  { name: ".psd", count: 5 },
  { name: ".webp", count: 4 },
  { name: ".blend", count: 4 },
  { name: ".fbx", count: 6 },
  { name: ".obj", count: 3 },
  { name: ".glb", count: 2 },
  { name: ".mov", count: 1 },
];

type FileIcon = "doc" | "img" | "aud" | "vid" | "oth";

const fileIcons: Record<FileIcon, LucideIcon> = {
  doc: FileText,
  img: ImageIcon,
  aud: Music2,
  vid: Video,
  oth: Box,
};

const recentFiles = [
  { name: "contract-signed.pdf", extension: ".pdf", icon: "doc" as FileIcon, location: "Legal", size: "2.1 MB", opened: "Today, 09:41" },
  { name: "bali-043.jpg", extension: ".jpg", icon: "img" as FileIcon, location: "Photos 2026", size: "4.8 MB", opened: "Today, 08:15" },
  { name: "character-rig.fbx", extension: ".fbx", icon: "oth" as FileIcon, location: "3D models", size: "86.3 MB", opened: "Today, 07:30" },
  { name: "budget-q3.xlsx", extension: ".xlsx", icon: "doc" as FileIcon, location: "Invoices 2026", size: "312 KB", opened: "Yesterday, 17:02" },
  { name: "scene-final.blend", extension: ".blend", icon: "oth" as FileIcon, location: "3D models", size: "212 MB", opened: "Yesterday, 11:20" },
  { name: "interview-notes.m4a", extension: ".m4a", icon: "aud" as FileIcon, location: "Thesis draft", size: "18.4 MB", opened: "30 Nov" },
  { name: "lecture-3.mp4", extension: ".mp4", icon: "vid" as FileIcon, location: "Thesis draft", size: "46.0 MB", opened: "28 Nov" },
  { name: "helmet.glb", extension: ".glb", icon: "oth" as FileIcon, location: "3D models", size: "9.4 MB", opened: "25 Nov" },
  { name: "passport-scan.png", extension: ".png", icon: "img" as FileIcon, location: "Scans", size: "1.1 MB", opened: "21 Nov" },
];

export default function RecentPage() {
  const [selectedExtensions, setSelectedExtensions] = useState<Set<string>>(() => new Set());
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [view, setView] = useState<"list" | "grid">("list");
  const pickerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const extensionCounts = useMemo(() => new Map(extensions.map((e) => [e.name, e.count])), []);
  const filteredExtensions = useMemo(() => {
    const query = search.trim().toLowerCase().replace(/^\./, "");
    return extensions
      .filter((e) => e.name.slice(1).includes(query))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [search]);

  const visibleFiles = recentFiles.filter(
    (file) => selectedExtensions.size === 0 || selectedExtensions.has(file.extension)
  );
  const selectedList = [...selectedExtensions];

  const closePicker = useCallback(() => {
    setPickerOpen(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (pickerOpen) searchRef.current?.focus();
  }, [pickerOpen]);

  useEffect(() => {
    if (!pickerOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        closePicker();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePicker();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pickerOpen, closePicker]);

  const toggleExtension = (extension: string) => {
    setSelectedExtensions((current) => {
      const next = new Set(current);
      if (next.has(extension)) next.delete(extension);
      else next.add(extension);
      return next;
    });
  };

  const clearExtensions = () => setSelectedExtensions(new Set());

  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>GitDrive</div>
        <NewButton />
        <nav aria-label="Main navigation" className={styles.navigation}>
          <a className={styles.navItem} href="/drive">
            <House aria-hidden="true" />
            Home
          </a>
          <a className={styles.navItem} href="/drive/my-drive">
            <Folder aria-hidden="true" />
            My Drive
          </a>
          <a className={`${styles.navItem} ${styles.active}`} href="/drive/recent">
            <Clock3 aria-hidden="true" />
            Recent
          </a>
          <a className={styles.navItem} href="#">
            <Star aria-hidden="true" />
            Starred
          </a>
          <a className={styles.navItem} href="#">
            <Trash2 aria-hidden="true" />
            Trash
          </a>
        </nav>

        <div className={styles.filterHeading}>
          <span>File types</span>
          {selectedExtensions.size > 0 && (
            <button className={styles.linkButton} onClick={clearExtensions} type="button">
              Clear
            </button>
          )}
        </div>
        {selectedExtensions.size > 0 ? (
          <div className={styles.chips}>
            {selectedList.map((extension) => (
              <button
                aria-label={`Remove ${extension} filter`}
                className={`${styles.chip} ${styles.mono}`}
                key={extension}
                onClick={() => toggleExtension(extension)}
                type="button"
              >
                {extension}
                <em>{extensionCounts.get(extension)}</em>
                <X aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <p className={styles.hint}>
            Choose the extensions you want to see. Only extensions found in your drive are listed.
          </p>
        )}

        <div className={styles.picker} ref={pickerRef}>
          <button
            aria-expanded={pickerOpen}
            aria-haspopup="dialog"
            className={styles.addButton}
            onClick={() => setPickerOpen(!pickerOpen)}
            ref={addButtonRef}
            type="button"
          >
            <Plus aria-hidden="true" />
            {selectedExtensions.size > 0 ? "Add or remove" : "Choose extensions"}
          </button>
          {pickerOpen && (
            <div aria-label="Choose extensions" className={styles.popover} role="dialog">
              <label className={styles.searchExtensions}>
                <Search aria-hidden="true" />
                <input
                  aria-label="Search extensions"
                  autoComplete="off"
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search extensions"
                  ref={searchRef}
                  spellCheck={false}
                  value={search}
                />
              </label>
              <div className={styles.extensionList}>
                {filteredExtensions.length > 0 ? (
                  filteredExtensions.map((extension) => (
                    <button
                      aria-checked={selectedExtensions.has(extension.name)}
                      className={styles.extensionOption}
                      key={extension.name}
                      onClick={() => toggleExtension(extension.name)}
                      role="checkbox"
                      type="button"
                    >
                      <span className={styles.checkbox}>
                        <Check aria-hidden="true" />
                      </span>
                      <span className={styles.mono}>{extension.name}</span>
                      <span className={styles.extensionCount}>{extension.count}</span>
                    </button>
                  ))
                ) : (
                  <div className={styles.noMatches}>
                    No extension matches &ldquo;{search.trim()}&rdquo;.
                  </div>
                )}
              </div>
              <div className={styles.popoverFooter}>
                <span>
                  {selectedExtensions.size > 0 ? `${selectedExtensions.size} selected` : "None selected"}
                </span>
                <button className={styles.linkButton} onClick={closePicker} type="button">
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={styles.repository}>
          <div>
            <span className={styles.connectionDot} />
            gitdrive-storage-a1b2c3
          </div>
          <p>Connected</p>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.toolbar}>
          <label className={styles.globalSearch}>
            <Search aria-hidden="true" />
            <input aria-label="Search" placeholder="Search in recent files" />
          </label>
          <a href="/login" className={styles.connectButton}>
            Connect
          </a>
        </div>
        <div className={styles.content}>
          <div className={styles.bentoGrid}>
            <section
              aria-labelledby="recent-title"
              className={`${styles.bentoCard} ${styles.recentCard}`}
              style={{ gridColumn: "1 / -1", minHeight: "500px" }}
            >
              <div className={styles.recentHeading}>
                <div className={styles.sectionHeader}>
                  <span className={styles.eyebrow}>ACTIVITY TIMELINE</span>
                  <h1 className={styles.sectionHeading} id="recent-title" style={{ fontSize: "28px" }}>
                    Recent files
                  </h1>
                </div>
                {selectedExtensions.size > 0 && (
                  <div className={styles.activeFilter}>
                    <code>{selectedList.join("  ")}</code>
                    <button onClick={clearExtensions} type="button">
                      Clear filter
                    </button>
                  </div>
                )}
                <span aria-label="View options" className={styles.viewOptions}>
                  <button
                    aria-label="List view"
                    className={`${styles.viewButton} ${view === "list" ? styles.selectedView : ""}`}
                    onClick={() => setView("list")}
                    type="button"
                  >
                    <List aria-hidden="true" />
                  </button>
                  <button
                    aria-label="Grid view"
                    className={`${styles.viewButton} ${view === "grid" ? styles.selectedView : ""}`}
                    onClick={() => setView("grid")}
                    type="button"
                  >
                    <Grid2X2 aria-hidden="true" />
                  </button>
                </span>
              </div>

              {view === "list" ? (
                <>
                  <div className={`${styles.fileRow} ${styles.tableHeader}`}>
                    <span>Name</span>
                    <span>Location</span>
                    <span className={`${styles.numeric} ${styles.sizeColumn}`}>Size</span>
                    <span className={styles.openedColumn}>Opened</span>
                  </div>
                  <div className={styles.files}>
                    {visibleFiles.map((file) => {
                      const FileTypeIcon = fileIcons[file.icon];
                      return (
                        <div className={styles.fileRow} key={file.name}>
                          <span className={styles.fileName}>
                            <FileTypeIcon aria-hidden="true" />
                            {file.name}
                          </span>
                          <span className={styles.muted}>{file.location}</span>
                          <span className={`${styles.numeric} ${styles.muted} ${styles.sizeColumn}`}>
                            {file.size}
                          </span>
                          <span className={`${styles.muted} ${styles.openedColumn}`}>
                            {file.opened}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: "14px",
                    marginTop: "16px",
                  }}
                >
                  {visibleFiles.map((file) => {
                    const FileTypeIcon = fileIcons[file.icon];
                    return (
                      <div
                        key={file.name}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          padding: "16px",
                          borderRadius: "14px",
                          border: "1px solid #edf0ec",
                          background: "#fbfcfa",
                          gap: "8px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <FileTypeIcon aria-hidden="true" style={{ color: "#236747" }} />
                          <b style={{ fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {file.name}
                          </b>
                        </div>
                        <span style={{ fontSize: "12px", color: "#737373" }}>{file.location}</span>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#8a8f8b", marginTop: "auto" }}>
                          <span>{file.size}</span>
                          <span>{file.opened}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {visibleFiles.length === 0 && (
                <div className={styles.emptyState}>
                  No recent files with these extensions
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
