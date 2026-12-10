"use client";

import {
  Box,
  Check,
  Clock3,
  FileText,
  Folder,
  Grid2X2,
  Heart,
  House,
  Image as ImageIcon,
  Info,
  List,
  Menu,
  MoreVertical,
  Music2,
  Plus,
  Search,
  Star,
  StarOff,
  Trash2,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import NewButton from "../../components/NewButton";
import shell from "../page.module.css";
import styles from "./page.module.css";

type FileIcon = "doc" | "img" | "aud" | "vid" | "oth";

const fileIcons: Record<FileIcon, LucideIcon> = {
  doc: FileText,
  img: ImageIcon,
  aud: Music2,
  vid: Video,
  oth: Box,
};

const extensions = [
  { name: ".pdf", count: 96 },
  { name: ".jpg", count: 84 },
  { name: ".docx", count: 58 },
  { name: ".xlsx", count: 40 },
  { name: ".png", count: 31 },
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

const availableExtensions = new Set(extensions.map((e) => e.name));

type StarredItem = {
  id: string;
  name: string;
  extension: string;
  icon: FileIcon;
  location: string;
  size: string;
  starredAt: string;
  lastOpened: string;
  tags: string[];
  isFolder: boolean;
};

const starredItems: StarredItem[] = [
  {
    id: "contract-signed.pdf",
    name: "contract-signed.pdf",
    extension: ".pdf",
    icon: "doc",
    location: "Legal",
    size: "2.1 MB",
    starredAt: "2 days ago",
    lastOpened: "Today, 09:41",
    tags: ["contract", "signed"],
    isFolder: false,
  },
  {
    id: "bali-043.jpg",
    name: "bali-043.jpg",
    extension: ".jpg",
    icon: "img",
    location: "Photos 2026",
    size: "4.8 MB",
    starredAt: "1 week ago",
    lastOpened: "Yesterday, 14:22",
    tags: ["travel", "bali"],
    isFolder: false,
  },
  {
    id: "thesis-draft",
    name: "Thesis draft",
    extension: "",
    icon: "doc",
    location: "Documents",
    size: "—",
    starredAt: "3 weeks ago",
    lastOpened: "2 days ago",
    tags: ["research", "writing"],
    isFolder: true,
  },
  {
    id: "budget-q3.xlsx",
    name: "budget-q3.xlsx",
    extension: ".xlsx",
    icon: "doc",
    location: "Invoices 2026",
    size: "312 KB",
    starredAt: "5 days ago",
    lastOpened: "Today, 08:30",
    tags: ["finance", "q3"],
    isFolder: false,
  },
  {
    id: "scene-final.blend",
    name: "scene-final.blend",
    extension: ".blend",
    icon: "oth",
    location: "3D models",
    size: "212 MB",
    starredAt: "1 day ago",
    lastOpened: "Yesterday, 11:20",
    tags: ["blender", "render"],
    isFolder: false,
  },
  {
    id: "interview-notes.m4a",
    name: "interview-notes.m4a",
    extension: ".m4a",
    icon: "aud",
    location: "Thesis draft",
    size: "18.4 MB",
    starredAt: "2 weeks ago",
    lastOpened: "30 Nov",
    tags: ["audio", "interview"],
    isFolder: false,
  },
  {
    id: "lecture-3.mp4",
    name: "lecture-3.mp4",
    extension: ".mp4",
    icon: "vid",
    location: "Thesis draft",
    size: "46.0 MB",
    starredAt: "10 days ago",
    lastOpened: "28 Nov",
    tags: ["lecture", "reference"],
    isFolder: false,
  },
  {
    id: "helmet.glb",
    name: "helmet.glb",
    extension: ".glb",
    icon: "oth",
    location: "3D models",
    size: "9.4 MB",
    starredAt: "4 days ago",
    lastOpened: "25 Nov",
    tags: ["asset", "glb"],
    isFolder: false,
  },
];

const groupedExtensions = [
  {
    id: "documents",
    name: "Documents",
    icon: FileText,
    extensions: [".pdf", ".docx", ".xlsx", ".pptx", ".md", ".txt", ".json"],
  },
  {
    id: "images",
    name: "Images",
    icon: ImageIcon,
    extensions: [".jpg", ".png", ".heic", ".psd", ".webp"],
  },
  {
    id: "video",
    name: "Video",
    icon: Video,
    extensions: [".mp4", ".mov"],
  },
  {
    id: "audio",
    name: "Audio",
    icon: Music2,
    extensions: [".m4a", ".mp3"],
  },
];

const classifiedExtensions = new Set(
  groupedExtensions.flatMap((group) => group.extensions),
);

const builtInQuickAccess = groupedExtensions
  .map((group) => ({
    ...group,
    extensions: group.extensions.filter((ext) => availableExtensions.has(ext)),
  }))
  .filter((group) => group.extensions.length > 0);

type ViewMode = "list" | "grid";
type SortKey = "starredAt" | "lastOpened" | "name" | "size";
type FilterKey = "type" | "tags";

const filterLabels: Record<FilterKey, string> = {
  type: "Type",
  tags: "Tags",
};

const filterOptions: Record<FilterKey, string[]> = {
  type: [
    "All types",
    "Images",
    "Documents",
    "Videos",
    "Audio",
    "Folders",
    "Other",
  ],
  tags: ["All tags", "contract", "travel", "finance", "research", "asset"],
};

const initialFilters: Record<FilterKey, string> = {
  type: "All types",
  tags: "All tags",
};

const typeToIcon: Record<string, FileIcon> = {
  Images: "img",
  Documents: "doc",
  Videos: "vid",
  Audio: "aud",
  Folders: "doc",
  Other: "oth",
};

const filterMatch = (item: StarredItem, key: FilterKey, value: string) => {
  if (value === "All types" || value === "All tags") return true;
  switch (key) {
    case "type":
      if (value === "Folders") return item.isFolder;
      if (value === "Other")
        return !["img", "doc", "vid", "aud"].includes(item.icon);
      return item.icon === typeToIcon[value];
    case "tags":
      return item.tags.includes(value);
  }
};

const sortItems = (
  items: StarredItem[],
  key: SortKey,
  ascending: boolean,
) => {
  return [...items].sort((a, b) => {
    let comparison = 0;
    switch (key) {
      case "starredAt":
        comparison = a.starredAt.localeCompare(b.starredAt);
        break;
      case "lastOpened":
        comparison = a.lastOpened.localeCompare(b.lastOpened);
        break;
      case "name":
        comparison = a.name.localeCompare(b.name, undefined, {
          sensitivity: "base",
        });
        break;
      case "size":
        comparison = a.size.localeCompare(b.size, undefined, {
          numeric: true,
          sensitivity: "base",
        });
        break;
    }
    return ascending ? comparison : -comparison;
  });
};

export default function StarredPage() {
  const [selectedExtensions, setSelectedExtensions] = useState<Set<string>>(
    () => new Set(),
  );
  const [extensionSearch, setExtensionSearch] = useState("");
  const [extensionPickerOpen, setExtensionPickerOpen] = useState(false);
  const [filters, setFilters] = useState<Record<FilterKey, string>>(
    initialFilters,
  );
  const [driveSearch, setDriveSearch] = useState("");
  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);
  const [view, setView] = useState<ViewMode>("grid");
  const [sortKey, setSortKey] = useState<SortKey>("starredAt");
  const [ascending, setAscending] = useState(false);
  const [openFileMenu, setOpenFileMenu] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<StarredItem | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [bulkActionOpen, setBulkActionOpen] = useState(false);
  const extensionPickerRef = useRef<HTMLDivElement>(null);
  const extensionSearchRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const previewDialogRef = useRef<HTMLDialogElement>(null);
  const keyboardShortcutsRef = useRef<HTMLDialogElement>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    const dialog = previewDialogRef.current;
    if (!dialog) return;
    if (previewFile && !dialog.open) dialog.showModal();
    else if (!previewFile && dialog.open) dialog.close();
  }, [previewFile]);

  useEffect(() => {
    if (!previewFile) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setPreviewFile(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [previewFile]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "?" && event.shiftKey) {
        event.preventDefault();
        setShowShortcuts((open) => !open);
      }
      if (event.key === "Escape" && showShortcuts) {
        setShowShortcuts(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showShortcuts]);

  const availableExtensionsWithCount = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of starredItems) {
      if (item.extension) {
        counts.set(item.extension, (counts.get(item.extension) ?? 0) + 1);
      }
    }
    return [...counts].map(([name, count]) => ({ name, count }));
  }, []);

  const filteredExtensions = useMemo(() => {
    const query = extensionSearch.trim().toLowerCase().replace(/^\./, "");
    return availableExtensionsWithCount
      .filter((ext) => ext.name.slice(1).includes(query))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [availableExtensionsWithCount, extensionSearch]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const item of starredItems) {
      item.tags.forEach((tag) => tags.add(tag));
    }
    return [...tags].sort();
  }, []);

  const visibleItems = useMemo(() => {
    const activeFilters = (Object.keys(filters) as FilterKey[]).filter(
      (key) => filters[key] !== initialFilters[key],
    );
    const query = driveSearch.trim().toLowerCase();
    return starredItems
      .filter((item) => {
        const matchesExtension =
          selectedExtensions.size === 0 ||
          (item.extension && selectedExtensions.has(item.extension));
        const matchesFilters = activeFilters.every((key) =>
          filterMatch(item, key, filters[key]),
        );
        const matchesSearch =
          query.length === 0 ||
          item.name.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query);
        return matchesExtension && matchesFilters && matchesSearch;
      })
      .sort((a, b) => {
        const comparison = sortItems([a, b], sortKey, ascending)[0] === a ? -1 : 1;
        return comparison;
      });
  }, [
    ascending,
    driveSearch,
    filters,
    selectedExtensions,
    sortKey,
  ]);

  const selectedCount = selectedItems.size;

  const closeExtensionPicker = useCallback(() => {
    setExtensionPickerOpen(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (extensionPickerOpen) extensionSearchRef.current?.focus();
  }, [extensionPickerOpen]);

  useEffect(() => {
    if (!extensionPickerOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !extensionPickerRef.current?.contains(event.target)
      ) {
        closeExtensionPicker();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeExtensionPicker();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeExtensionPicker, extensionPickerOpen]);

  const toggleExtension = (extension: string) => {
    setSelectedExtensions((current) => {
      const next = new Set(current);
      if (next.has(extension)) next.delete(extension);
      else next.add(extension);
      return next;
    });
  };

  const toggleExtensionPicker = () => {
    if (extensionPickerOpen) {
      closeExtensionPicker();
      return;
    }
    setExtensionSearch("");
    setExtensionPickerOpen(true);
  };

  const chooseFilter = (key: FilterKey, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setOpenFilter(null);
  };

  const toggleSelectItem = (id: string) => {
    setSelectedItems((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisible = () => {
    if (selectedCount === visibleItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(visibleItems.map((item) => item.id)));
    }
  };

  const handleBulkUnstar = () => {
    console.log("Bulk unstar:", [...selectedItems]);
    setSelectedItems(new Set());
    setBulkActionOpen(false);
  };

  const handleBulkMove = () => {
    console.log("Bulk move:", [...selectedItems]);
    setSelectedItems(new Set());
    setBulkActionOpen(false);
  };

  const beginPreview = (item: StarredItem) => {
    setOpenFileMenu(null);
    setPreviewFile(item);
  };

  const formatSize = (size: string) => size;

  return (
    <div className={shell.app}>
      <aside className={shell.sidebar}>
        <div className={shell.brand}>GitDrive</div>
        <NewButton />
        <nav aria-label="Main navigation" className={shell.navigation}>
          <Link className={shell.navItem} href="/">
            <House aria-hidden="true" />
            Home
          </Link>
          <Link className={shell.navItem} href="/my-drive">
            <Folder aria-hidden="true" />
            My Drive
          </Link>
          <Link className={shell.navItem} href="/recent">
            <Clock3 aria-hidden="true" />
            Recent
          </Link>
          <Link
            aria-current="page"
            className={`${shell.navItem} ${shell.active}`}
            href="/starred"
          >
            <Star aria-hidden="true" />
            Starred
          </Link>
          <Link className={shell.navItem} href="#">
            <Trash2 aria-hidden="true" />
            Trash
          </Link>
        </nav>

        <div className={shell.filterHeading}>
          <span>File types</span>
          {selectedExtensions.size > 0 && (
            <button
              className={shell.linkButton}
              onClick={() => setSelectedExtensions(new Set())}
              type="button"
            >
              Clear
            </button>
          )}
        </div>
        {selectedExtensions.size > 0 ? (
          <div className={shell.chips}>
            {[...selectedExtensions].map((extension) => (
              <button
                aria-label={`Remove ${extension} filter`}
                className={`${shell.chip} ${shell.mono}`}
                key={extension}
                onClick={() => toggleExtension(extension)}
                type="button"
              >
                {extension}
                <em>
                  {availableExtensionsWithCount.find(
                    (item) => item.name === extension,
                  )?.count ?? 0}
                </em>
                <X aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <p className={shell.hint}>
            Choose the extensions you want to see. Only extensions found in your
            drive are listed.
          </p>
        )}

        <div className={shell.picker} ref={extensionPickerRef}>
          <button
            aria-expanded={extensionPickerOpen}
            aria-haspopup="dialog"
            className={shell.addButton}
            onClick={toggleExtensionPicker}
            ref={addButtonRef}
            type="button"
          >
            <Plus aria-hidden="true" />
            {selectedExtensions.size > 0
              ? "Add or remove"
              : "Choose extensions"}
          </button>
          {extensionPickerOpen && (
            <div
              aria-label="Choose extensions"
              className={shell.popover}
              role="dialog"
            >
              <label className={shell.searchExtensions}>
                <Search aria-hidden="true" />
                <input
                  aria-label="Search extensions"
                  autoComplete="off"
                  onChange={(event) => setExtensionSearch(event.target.value)}
                  placeholder="Search extensions"
                  ref={extensionSearchRef}
                  spellCheck={false}
                  value={extensionSearch}
                />
              </label>
              <div className={shell.extensionList}>
                {filteredExtensions.length > 0 ? (
                  filteredExtensions.map((extension) => (
                    <button
                      aria-checked={selectedExtensions.has(extension.name)}
                      className={shell.extensionOption}
                      key={extension.name}
                      onClick={() => toggleExtension(extension.name)}
                      role="checkbox"
                      type="button"
                    >
                      <span className={shell.checkbox}>
                        <Check aria-hidden="true" />
                      </span>
                      <span className={shell.mono}>{extension.name}</span>
                      <span className={shell.extensionCount}>
                        {extension.count}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className={shell.noMatches}>
                    No extension matches "{extensionSearch.trim()}".
                  </div>
                )}
              </div>
              <div className={shell.popoverFooter}>
                <span>
                  {selectedExtensions.size > 0
                    ? `${selectedExtensions.size} selected`
                    : "None selected"}
                </span>
                <button
                  className={shell.linkButton}
                  onClick={closeExtensionPicker}
                  type="button"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={shell.repository}>
          <div>
            <span className={shell.connectionDot} />
            gitdrive-storage-a1b2c3
          </div>
          <p>Connected</p>
        </div>
      </aside>

      <main className={shell.main}>
        <div className={shell.toolbar}>
          <label className={shell.globalSearch}>
            <Search aria-hidden="true" />
            <input
              aria-label="Search"
              onChange={(event) => setDriveSearch(event.target.value)}
              placeholder="Search in Starred"
              value={driveSearch}
            />
          </label>
          <span aria-label="Account" className={shell.avatar}>
            RA
          </span>
        </div>

        <div className={shell.content}>
          <header className={styles.driveHeader}>
            <div className={styles.titleMenu}>
              <button
                aria-expanded={false}
                className={styles.titleButton}
                type="button"
              >
                <h1>Starred</h1>
                <Menu aria-hidden="true" />
              </button>
            </div>

            <div className={styles.headerActions}>
              <div
                aria-label="View mode"
                className={styles.viewToggle}
                role="group"
              >
                <button
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  className={view === "list" ? styles.selectedView : ""}
                  onClick={() => setView("list")}
                  type="button"
                >
                  <List aria-hidden="true" />
                </button>
                <button
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  className={view === "grid" ? styles.selectedView : ""}
                  onClick={() => setView("grid")}
                  type="button"
                >
                  <Grid2X2 aria-hidden="true" />
                </button>
              </div>

              <div className={styles.sortWrap}>
                <label htmlFor="sort-select" className={styles.sortLabel}>
                  Sort
                </label>
                <select
                  id="sort-select"
                  className={styles.sortSelect}
                  onChange={(e) => {
                    const [key, dir] = e.target.value.split("-");
                    setSortKey(key as SortKey);
                    setAscending(dir === "asc");
                  }}
                  value={`${sortKey}-${ascending ? "asc" : "desc"}`}
                >
                  <option value="starredAt-desc">Newest starred</option>
                  <option value="starredAt-asc">Oldest starred</option>
                  <option value="lastOpened-desc">Recently opened</option>
                  <option value="lastOpened-asc">Least recently opened</option>
                  <option value="name-asc">Name (A–Z)</option>
                  <option value="name-desc">Name (Z–A)</option>
                  <option value="size-desc">Size (largest)</option>
                  <option value="size-asc">Size (smallest)</option>
                </select>
              </div>

              <button
                aria-label="Keyboard shortcuts"
                className={styles.iconButton}
                onClick={() => setShowShortcuts(true)}
                type="button"
              >
                <Info aria-hidden="true" />
              </button>
            </div>
          </header>

          {(Object.keys(filterLabels) as FilterKey[]).map((key) => (
            <div className={styles.filterWrap} key={key}>
              <button
                aria-expanded={openFilter === key}
                aria-haspopup="menu"
                className={styles.filterButton}
                onClick={() =>
                  setOpenFilter((open) => (open === key ? null : key))
                }
                type="button"
              >
                {filters[key] === initialFilters[key]
                  ? filterLabels[key]
                  : filters[key]}
                <MoreVertical aria-hidden="true" />
              </button>
              {openFilter === key && (
                <div className={styles.filterMenu} role="menu">
                  {filterOptions[key].map((option) => (
                    <button
                      aria-checked={filters[key] === option}
                      className={styles.filterOption}
                      key={option}
                      onClick={() => chooseFilter(key, option)}
                      role="menuitemradio"
                      type="button"
                    >
                      {option}
                      {filters[key] === option && (
                        <Check aria-hidden="true" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {selectedCount > 0 && (
            <div className={styles.bulkBar} role="status">
              <span>{selectedCount} item{selectedCount > 1 ? "s" : ""} selected</span>
              <div className={styles.bulkActions}>
                <button
                  className={styles.bulkActionButton}
                  onClick={handleBulkUnstar}
                  type="button"
                >
                  <StarOff aria-hidden="true" />
                  Remove star
                </button>
                <button
                  className={styles.bulkActionButton}
                  onClick={handleBulkMove}
                  type="button"
                >
                  <Folder aria-hidden="true" />
                  Move to folder
                </button>
                <button
                  className={styles.bulkActionButton}
                  onClick={() => {
                    setSelectedItems(new Set());
                    setBulkActionOpen(false);
                  }}
                  type="button"
                >
                  <X aria-hidden="true" />
                  Clear selection
                </button>
              </div>
            </div>
          )}

          {view === "list" ? (
            <section
              aria-label="Starred items"
              className={styles.fileTable}
              role="table"
            >
              <div
                className={`${styles.tableRow} ${styles.tableHeader}`}
                role="row"
              >
                <div className={styles.selectHeaderCell} role="columnheader">
                  <input
                    aria-label="Select all"
                    checked={selectedCount === visibleItems.length && visibleItems.length > 0}
                    onChange={selectAllVisible}
                    type="checkbox"
                  />
                </div>
                <div
                  aria-sort={
                    sortKey === "name"
                      ? ascending
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className={styles.nameHeaderCell}
                  role="columnheader"
                >
                  <button
                    aria-label={
                      `Sort by name ${
                        sortKey === "name"
                          ? ascending
                            ? "ascending"
                            : "descending"
                          : "none"
                      }`
                    }
                    className={styles.nameHeading}
                    onClick={() => {
                      if (sortKey === "name") setAscending(!ascending);
                      else {
                        setSortKey("name");
                        setAscending(true);
                      }
                    }}
                    type="button"
                  >
                    Name
                  </button>
                </div>
                <span role="columnheader">Location</span>
                <span role="columnheader">Starred</span>
                <span role="columnheader">Last opened</span>
                <span
                  aria-hidden="true"
                  className={styles.headerMenu}
                  role="columnheader"
                >
                  <MoreVertical />
                </span>
              </div>

              {visibleItems.map((item) => (
                <div className={styles.tableRow} key={item.id} role="row">
                  <div className={styles.selectCell} role="cell">
                    <input
                      aria-label={`Select ${item.name}`}
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelectItem(item.id)}
                      type="checkbox"
                    />
                  </div>
                  <span className={styles.fileName} role="cell">
                    {item.isFolder ? (
                      <Folder aria-hidden="true" className={styles.folderIcon} />
                    ) : (
                      <span className={styles.imageIcon}>
                        {(() => {
                          const FileTypeIcon = fileIcons[item.icon];
                          return <FileTypeIcon aria-hidden="true" />;
                        })()}
                      </span>
                    )}
                    <span className={styles.fileNameText}>{item.name}</span>
                  </span>
                  <span className={styles.muted} role="cell">
                    {item.location}
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    {item.starredAt}
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    {item.lastOpened}
                  </span>
                  <div className={styles.fileMenuWrap} role="cell">
                    <button
                      aria-expanded={openFileMenu === item.id}
                      aria-label={`More options for ${item.name}`}
                      className={styles.moreButton}
                      onClick={() =>
                        setOpenFileMenu((open) =>
                          open === item.id ? null : item.id,
                        )
                      }
                      type="button"
                    >
                      <MoreVertical aria-hidden="true" />
                    </button>
                    {openFileMenu === item.id && (
                      <div className={styles.fileMenu} role="menu">
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            beginPreview(item);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          Preview
                        </button>
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            toggleSelectItem(item.id);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          {selectedItems.has(item.id)
                            ? "Deselect"
                            : "Select"}
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Remove star
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Move to folder
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {visibleItems.length === 0 && (
                <p className={styles.emptyState}>
                  No starred items match these filters.
                </p>
              )}
            </section>
          ) : (
            <section
              aria-label="Starred items"
              className={styles.fileGrid}
            >
              {visibleItems.map((item) => (
                <article
                  className={`${styles.fileCard} ${styles.gridCard}`}
                  key={item.id}
                >
                  <div className={styles.cardCheckbox}>
                    <input
                      aria-label={`Select ${item.name}`}
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleSelectItem(item.id)}
                      type="checkbox"
                    />
                  </div>
                  <div className={styles.cardPreview}>
                    {item.isFolder ? (
                      <Folder aria-hidden="true" className={styles.folderIcon} />
                    ) : (
                      <span className={styles.imageIcon}>
                        {(() => {
                          const FileTypeIcon = fileIcons[item.icon];
                          return <FileTypeIcon aria-hidden="true" />;
                        })()}
                      </span>
                    )}
                  </div>
                  <div className={styles.cardDetails}>
                    <span className={styles.cardName}>{item.name}</span>
                    <span className={styles.cardLocation}>
                      {item.location}
                    </span>
                    <div className={styles.cardMeta}>
                      <span>Starred {item.starredAt}</span>
                      <span>·</span>
                      <span>Opened {item.lastOpened}</span>
                      {item.size !== "—" && (
                        <>
                          <span>·</span>
                          <span>{item.size}</span>
                        </>
                      )}
                    </div>
                    {item.tags.length > 0 && (
                      <div className={styles.cardTags}>
                        {item.tags.map((tag) => (
                          <span
                            className={styles.cardTag}
                            key={tag}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      aria-label={`More options for ${item.name}`}
                      className={styles.moreButton}
                      onClick={() =>
                        setOpenFileMenu((open) =>
                          open === item.id ? null : item.id,
                        )
                      }
                      type="button"
                    >
                      <MoreVertical aria-hidden="true" />
                    </button>
                    {openFileMenu === item.id && (
                      <div className={styles.fileMenu} role="menu">
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            beginPreview(item);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          Preview
                        </button>
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            toggleSelectItem(item.id);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          {selectedItems.has(item.id)
                            ? "Deselect"
                            : "Select"}
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Remove star
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Move to folder
                        </button>
                      </div>
                    )}
                    <button
                      aria-label={
                        selectedItems.has(item.id)
                          ? "Deselect"
                          : "Select"
                      }
                      className={styles.starButton}
                      onClick={() => toggleSelectItem(item.id)}
                      type="button"
                    >
                      {selectedItems.has(item.id) ? (
                        <Star className={styles.starActive} aria-hidden="true" />
                      ) : (
                        <Star aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </article>
              ))}

              {visibleItems.length === 0 && (
                <p className={styles.emptyState}>
                  No starred items match these filters.
                </p>
              )}
            </section>
          )}

          <dialog
            aria-labelledby="preview-title"
            className={styles.previewDialog}
            onCancel={(event) => {
              event.preventDefault();
              setPreviewFile(null);
            }}
            onClose={() => setPreviewFile(null)}
            onClick={(event) => {
              if (event.target === event.currentTarget) setPreviewFile(null);
            }}
            ref={previewDialogRef}
          >
            {previewFile && (
              <>
                <header className={styles.previewHeader}>
                  <div className={styles.previewHeading}>
                    {previewFile.isFolder ? (
                      <Folder aria-hidden="true" />
                    ) : (
                      <span className={styles.imageIcon}>
                        {(() => {
                          const FileTypeIcon = fileIcons[previewFile.icon];
                          return <FileTypeIcon aria-hidden="true" />;
                        })()}
                      </span>
                    )}
                    <div>
                      <span>Item preview</span>
                      <h2 id="preview-title">{previewFile.name}</h2>
                    </div>
                  </div>
                  <button
                    aria-label="Close preview"
                    className={styles.previewClose}
                    onClick={() => setPreviewFile(null)}
                    type="button"
                  >
                    <X aria-hidden="true" />
                  </button>
                </header>
                <div className={styles.previewBody}>
                  <div className={styles.previewStage}>
                    {previewFile.isFolder ? (
                      <>
                        <Folder aria-hidden="true" style={{ fontSize: 48 }} />
                        <strong>Folder</strong>
                        <p>Folder preview not available.</p>
                      </>
                    ) : (
                      <>
                        <span className={styles.imageIcon}>
                          {(() => {
                            const FileTypeIcon = fileIcons[previewFile.icon];
                            return <FileTypeIcon aria-hidden="true" />;
                          })()}
                        </span>
                        <strong>Preview unavailable</strong>
                        <p>
                          This demo item has no stored contents to display yet.
                        </p>
                      </>
                    )}
                  </div>
                  <aside aria-label="Item details" className={styles.previewDetails}>
                    <h3>Details</h3>
                    <dl>
                      <div>
                        <dt>Type</dt>
                        <dd>
                          {previewFile.isFolder
                            ? "Folder"
                            : previewFile.icon} (
                          {previewFile.extension || "—"})
                        </dd>
                      </div>
                      <div>
                        <dt>Size</dt>
                        <dd>{previewFile.size}</dd>
                      </div>
                      <div>
                        <dt>Location</dt>
                        <dd>{previewFile.location}</dd>
                      </div>
                      <div>
                        <dt>Starred</dt>
                        <dd>{previewFile.starredAt}</dd>
                      </div>
                      <div>
                        <dt>Last opened</dt>
                        <dd>{previewFile.lastOpened}</dd>
                      </div>
                      {previewFile.tags.length > 0 && (
                        <div>
                          <dt>Tags</dt>
                          <dd>
                            {previewFile.tags.map((tag) => (
                              <span className={styles.cardTag} key={tag}>
                                #{tag}
                              </span>
                            ))}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </aside>
                </div>
              </>
            )}
          </dialog>

          <dialog
            aria-labelledby="shortcuts-title"
            className={styles.shortcutsDialog}
            onCancel={(event) => {
              event.preventDefault();
              setShowShortcuts(false);
            }}
            onClose={() => setShowShortcuts(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) setShowShortcuts(false);
            }}
            ref={keyboardShortcutsRef}
            open={showShortcuts}
          >
            <header className={styles.shortcutsHeader}>
              <div>
                <span>Help</span>
                <h2 id="shortcuts-title">Keyboard shortcuts</h2>
              </div>
              <button
                aria-label="Close shortcuts"
                className={styles.previewClose}
                onClick={() => setShowShortcuts(false)}
                type="button"
              >
                <X aria-hidden="true" />
              </button>
            </header>
            <div className={styles.shortcutsBody}>
              <div className={styles.shortcutGroup}>
                <h3>Navigation</h3>
                <dl className={styles.shortcutList}>
                  <div><dt>G then H</dt><dd>Go to Home</dd></div>
                  <div><dt>G then D</dt><dd>Go to My Drive</dd></div>
                  <div><dt>G then R</dt><dd>Go to Recent</dd></div>
                  <div><dt>G then S</dt><dd>Go to Starred</dd></div>
                  <div><dt>G then T</dt><dd>Go to Trash</dd></div>
                </dl>
              </div>
              <div className={styles.shortcutGroup}>
                <h3>Actions</h3>
                <dl className={styles.shortcutList}>
                  <div><dt>/</dt><dd>Focus search</dd></div>
                  <div><dt>S</dt><dd>Toggle star on selected</dd></div>
                  <div><dt>Shift + S</dt><dd>Select all visible</dd></div>
                  <div><dt>Enter</dt><dd>Open / preview</dd></div>
                  <div><dt>M</dt><dd>Move to folder</dd></div>
                  <div><dt>Delete</dt><dd>Remove star</dd></div>
                </dl>
              </div>
              <div className={styles.shortcutGroup}>
                <h3>View</h3>
                <dl className={styles.shortcutList}>
                  <div><dt>V then L</dt><dd>List view</dd></div>
                  <div><dt>V then G</dt><dd>Grid view</dd></div>
                  <div><dt>?</dt><dd>Show this help</dd></div>
                </dl>
              </div>
            </div>
          </dialog>
        </div>
      </main>
    </div>
  );
}