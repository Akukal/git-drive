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
  Info,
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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./page.module.css";

const storageCategories = [
  { name: "Images", color: "#2F7FC1", size: 520 },
  { name: "Documents", color: "#D98A2B", size: 210 },
  { name: "Audio", color: "#8A63B8", size: 90 },
  { name: "Video", color: "#C4503F", size: 310 },
  { name: "Other", color: "#8C9199", size: 640 },
];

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

const files: {
  name: string;
  extension: string;
  icon: FileIcon;
  location: string;
  size: string;
  opened: string;
}[] = [
  { name: "contract-signed.pdf", extension: ".pdf", icon: "doc", location: "Legal", size: "2.1 MB", opened: "Today, 09:41" },
  { name: "bali-043.jpg", extension: ".jpg", icon: "img", location: "Photos 2026", size: "4.8 MB", opened: "Today, 08:15" },
  { name: "character-rig.fbx", extension: ".fbx", icon: "oth", location: "3D models", size: "86.3 MB", opened: "Today, 07:30" },
  { name: "budget-q3.xlsx", extension: ".xlsx", icon: "doc", location: "Invoices 2026", size: "312 KB", opened: "Yesterday, 17:02" },
  { name: "scene-final.blend", extension: ".blend", icon: "oth", location: "3D models", size: "212 MB", opened: "Yesterday, 11:20" },
  { name: "interview-notes.m4a", extension: ".m4a", icon: "aud", location: "Thesis draft", size: "18.4 MB", opened: "30 Nov" },
  { name: "lecture-3.mp4", extension: ".mp4", icon: "vid", location: "Thesis draft", size: "46.0 MB", opened: "28 Nov" },
  { name: "helmet.glb", extension: ".glb", icon: "oth", location: "3D models", size: "9.4 MB", opened: "25 Nov" },
  { name: "passport-scan.png", extension: ".png", icon: "img", location: "Scans", size: "1.1 MB", opened: "21 Nov" },
];

const quickAccess = [
  { name: "Invoices 2026", count: "24 files" },
  { name: "Photos 2026", count: "312 files" },
  { name: "Thesis draft", count: "18 files" },
  { name: "3D models", count: "15 files" },
];

const totalStorage = 5000;
const usedStorage = storageCategories.reduce((total, category) => total + category.size, 0);
const formatSize = (size: number) =>
  size >= 1000 ? `${(size / 1000).toFixed(1)} GB` : `${size} MB`;

export default function Home() {
  const [selectedExtensions, setSelectedExtensions] = useState<Set<string>>(
    () => new Set(),
  );
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const extensionCounts = useMemo(
    () => new Map(extensions.map((extension) => [extension.name, extension.count])),
    [],
  );
  const filteredExtensions = useMemo(() => {
    const query = search.trim().toLowerCase().replace(/^\./, "");
    return extensions
      .filter((extension) => extension.name.slice(1).includes(query))
      .sort(
        (a, b) =>
          b.count - a.count || a.name.localeCompare(b.name),
      );
  }, [search]);
  const visibleFiles = files.filter(
    (file) =>
      selectedExtensions.size === 0 || selectedExtensions.has(file.extension),
  );
  const selectedList = [...selectedExtensions];

  const closePicker = useCallback(() => {
    setPickerOpen(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (pickerOpen) {
      searchRef.current?.focus();
    }
  }, [pickerOpen]);

  useEffect(() => {
    if (!pickerOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !pickerRef.current?.contains(event.target)
      ) {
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
  const togglePicker = () => {
    if (pickerOpen) {
      closePicker();
      return;
    }

    setSearch("");
    setPickerOpen(true);
  };

  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>GitDrive</div>
        <button className={styles.newButton} type="button">
          <Plus aria-hidden="true" />
          New
        </button>
        <nav aria-label="Main navigation" className={styles.navigation}>
          <a className={`${styles.navItem} ${styles.active}`} href="#">
            <House aria-hidden="true" />
            Home
          </a>
          <a className={styles.navItem} href="/my-drive">
            <Folder aria-hidden="true" />
            My Drive
          </a>
          <a className={styles.navItem} href="#">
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
            <button
              className={styles.linkButton}
              onClick={clearExtensions}
              type="button"
            >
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
            Choose the extensions you want to see. Only extensions found in
            your drive are listed.
          </p>
        )}

        <div className={styles.picker} ref={pickerRef}>
          <button
            aria-expanded={pickerOpen}
            aria-haspopup="dialog"
            className={styles.addButton}
            onClick={togglePicker}
            ref={addButtonRef}
            type="button"
          >
            <Plus aria-hidden="true" />
            {selectedExtensions.size > 0
              ? "Add or remove"
              : "Choose extensions"}
          </button>
          {pickerOpen && (
            <div
              aria-label="Choose extensions"
              className={styles.popover}
              role="dialog"
            >
              <label className={styles.searchExtensions}>
                <Search aria-hidden="true" />
                <input
                  aria-label="Search extensions"
                  autoComplete="off"
                  onChange={(event) => setSearch(event.target.value)}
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
                      <span className={styles.extensionCount}>
                        {extension.count}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className={styles.noMatches}>
                    No extension matches “{search.trim()}”.
                  </div>
                )}
              </div>
              <div className={styles.popoverFooter}>
                <span>
                  {selectedExtensions.size > 0
                    ? `${selectedExtensions.size} selected`
                    : "None selected"}
                </span>
                <button
                  className={styles.linkButton}
                  onClick={closePicker}
                  type="button"
                >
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
            <input aria-label="Search" placeholder="Search in Drive" />
          </label>
          <a
            href="/login"
            className={styles.connectButton}
          >
            Connect
          </a>
        </div>
        <div className={styles.content}>
          <div className={styles.bentoGrid}>
            <section
              aria-labelledby="home-title"
              className={`${styles.bentoCard} ${styles.storageCard}`}
            >
              <div className={styles.pageHeader}>
                <div className={styles.welcomeText}>
                  <span className={styles.eyebrow}>YOUR DRIVE</span>
                  <h1 id="home-title">Home</h1>
                </div>
                <div className={styles.storage}>
                  <div className={styles.storageLabel}>
                  <span>
                    <b>{formatSize(usedStorage)}</b> of 5 GB
                  </span>
                  <span className={styles.note}>
                    <Info aria-hidden="true" />
                    Deleting a file doesn&apos;t shrink the repository history
                  </span>
                  </div>
                  <div
                  aria-label={`Storage by file type: ${storageCategories
                    .map(
                      (category) =>
                        `${category.name} ${formatSize(category.size)}`,
                    )
                    .join(", ")}, free ${formatSize(totalStorage - usedStorage)}`}
                  className={styles.storageBar}
                  role="img"
                  >
                  {storageCategories.map((category, index) => (
                    <i
                      className={styles.storageSegment}
                      data-index={index}
                      key={category.name}
                      onMouseEnter={() => setHoveredCategory(index)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      style={{
                        backgroundColor: category.color,
                        flex: `0 1 ${(category.size / totalStorage) * 100}%`,
                        opacity:
                          hoveredCategory === null ||
                          hoveredCategory === index
                            ? 1
                            : 0.3,
                      }}
                    />
                  ))}
                  <i
                    className={`${styles.storageSegment} ${styles.freeSegment}`}
                    style={{
                      flex: `0 1 ${((totalStorage - usedStorage) / totalStorage) * 100}%`,
                    }}
                    />
                  </div>
                  <div className={styles.legend}>
                  {storageCategories.map((category, index) => (
                    <span
                      className={styles.legendItem}
                      key={category.name}
                      onMouseEnter={() => setHoveredCategory(index)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <span
                        className={styles.categoryDot}
                        style={{ backgroundColor: category.color }}
                      />
                      {category.name}
                      <span className={styles.muted}>
                        {formatSize(category.size)}
                      </span>
                    </span>
                  ))}
                  <span
                    className={`${styles.legendItem} ${styles.freeLegend}`}
                    onMouseEnter={() => setHoveredCategory(null)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <span
                      className={`${styles.categoryDot} ${styles.freeDot}`}
                    />
                    Free
                    <span className={styles.muted}>
                      {formatSize(totalStorage - usedStorage)}
                    </span>
                  </span>
                  </div>
                </div>
              </div>
            </section>

            <section
              aria-labelledby="quick-access-title"
              className={`${styles.bentoCard} ${styles.quickCard}`}
            >
              <div className={styles.sectionHeader}>
                <span className={styles.eyebrow}>PICK UP WHERE YOU LEFT OFF</span>
                <h2 className={styles.sectionHeading} id="quick-access-title">
                  Quick access
                </h2>
              </div>
              <div className={styles.quickAccess}>
                {quickAccess.map((item) => (
                  <a className={styles.folderCard} href="#" key={item.name}>
                    <Folder aria-hidden="true" />
                    <b>{item.name}</b>
                    <span className={styles.muted}>{item.count}</span>
                  </a>
                ))}
              </div>
            </section>

            <section
              aria-labelledby="recent-title"
              className={`${styles.bentoCard} ${styles.recentCard}`}
            >
              <div className={styles.recentHeading}>
                <div className={styles.sectionHeader}>
                  <span className={styles.eyebrow}>LAST OPENED</span>
                  <h2 className={styles.sectionHeading} id="recent-title">
                    Recent files
                  </h2>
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
                    className={`${styles.viewButton} ${styles.selectedView}`}
                    type="button"
                  >
                    <List aria-hidden="true" />
                  </button>
                  <button
                    aria-label="Grid view"
                    className={styles.viewButton}
                    type="button"
                  >
                    <Grid2X2 aria-hidden="true" />
                  </button>
                </span>
              </div>
              <div className={`${styles.fileRow} ${styles.tableHeader}`}>
                <span>Name</span>
                <span>Location</span>
                <span className={`${styles.numeric} ${styles.sizeColumn}`}>
                  Size
                </span>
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
                      <span
                        className={`${styles.numeric} ${styles.muted} ${styles.sizeColumn}`}
                      >
                        {file.size}
                      </span>
                      <span className={`${styles.muted} ${styles.openedColumn}`}>
                        {file.opened}
                      </span>
                    </div>
                  );
                })}
              </div>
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
