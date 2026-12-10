"use client";

import {
  ArrowUp,
  Check,
  ChevronDown,
  Clock3,
  FileImage,
  Folder,
  Grid2X2,
  House,
  Info,
  List,
  MoreVertical,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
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

type FilterKey = "type" | "people" | "modified" | "source";
type FileType = "Images" | "Documents" | "Videos" | "Audio";
type DriveFile = {
  id: string;
  name: string;
  folderId: string | null;
  extension: string;
  owner: string;
  modified: string;
  size: string;
  type: FileType;
  source: "My Drive" | "Shared with me";
};

type DriveFolder = {
  id: string;
  name: string;
  parentId: string | null;
  modified: string;
};

const folders: DriveFolder[] = [
  {
    id: "photos-2026",
    name: "Photos 2026",
    parentId: null,
    modified: "May 31",
  },
  {
    id: "bali-trip",
    name: "Bali trip",
    parentId: "photos-2026",
    modified: "May 31",
  },
];

const files: DriveFile[] = [
  { id: "haikal", name: "haikal.jpg", folderId: null, extension: ".jpg", owner: "me", modified: "Apr 26", size: "412 KB", type: "Images", source: "My Drive" },
  { id: "img-163542", name: "IMG_20260529_163542.jpg", folderId: "photos-2026", extension: ".jpg", owner: "me", modified: "May 29", size: "192 KB", type: "Images", source: "My Drive" },
  { id: "img-201459", name: "IMG_20260529_201459.jpg", folderId: "photos-2026", extension: ".jpg", owner: "me", modified: "May 29", size: "235 KB", type: "Images", source: "My Drive" },
  { id: "img-201737", name: "IMG_20260529_201737.jpg", folderId: "photos-2026", extension: ".jpg", owner: "me", modified: "May 29", size: "209 KB", type: "Images", source: "My Drive" },
  { id: "img-202323", name: "IMG_20260529_202323.jpg", folderId: "bali-trip", extension: ".jpg", owner: "me", modified: "May 29", size: "147 KB", type: "Images", source: "My Drive" },
  { id: "img-110208", name: "IMG_20260531_110208.jpg", folderId: "bali-trip", extension: ".jpg", owner: "me", modified: "May 31", size: "173 KB", type: "Images", source: "My Drive" },
  { id: "img-110258", name: "IMG_20260531_110258.jpg", folderId: "bali-trip", extension: ".jpg", owner: "me", modified: "May 31", size: "212 KB", type: "Images", source: "My Drive" },
  { id: "img-110422", name: "IMG_20260531_110422.jpg", folderId: "photos-2026", extension: ".jpg", owner: "me", modified: "May 31", size: "186 KB", type: "Images", source: "My Drive" },
  { id: "img-111015", name: "IMG_20260531_111015.jpg", folderId: "photos-2026", extension: ".jpg", owner: "me", modified: "May 31", size: "254 KB", type: "Images", source: "My Drive" },
];

const filterLabels: Record<FilterKey, string> = {
  type: "Type",
  people: "People",
  modified: "Modified",
  source: "Source",
};

const filterOptions: Record<FilterKey, string[]> = {
  type: ["Any type", "Images", "Documents", "Videos", "Audio"],
  people: ["Anyone", "Me", "Shared with me"],
  modified: ["Any time", "Apr 26", "May 29", "May 31"],
  source: ["All sources", "My Drive", "Shared with me"],
};

const initialFilters: Record<FilterKey, string> = {
  type: "Any type",
  people: "Anyone",
  modified: "Any time",
  source: "All sources",
};

const filterMatch = (file: DriveFile, key: FilterKey, value: string) => {
  switch (key) {
    case "type":
      return value === "Any type" || file.type === value;
    case "people":
      return value === "Anyone" || (value === "Me" && file.owner === "me");
    case "modified":
      return value === "Any time" || file.modified === value;
    case "source":
      return value === "All sources" || file.source === value;
  }
};

export default function MyDrive({
  folderId: currentFolderId,
}: {
  folderId: string | null;
}) {
  const currentFolder =
    folders.find((folder) => folder.id === currentFolderId) ?? null;
  const folderNotFound = currentFolderId !== null && currentFolder === null;
  const [driveFiles, setDriveFiles] = useState(files);
  const [selectedExtensions, setSelectedExtensions] = useState<Set<string>>(
    () => new Set(),
  );
  const [extensionSearch, setExtensionSearch] = useState("");
  const [extensionPickerOpen, setExtensionPickerOpen] = useState(false);
  const [filters, setFilters] =
    useState<Record<FilterKey, string>>(initialFilters);
  const [driveSearch, setDriveSearch] = useState("");
  const [openFilter, setOpenFilter] = useState<FilterKey | null>(null);
  const [titleMenuOpen, setTitleMenuOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [view, setView] = useState<"list" | "grid">("list");
  const [ascending, setAscending] = useState(true);
  const [openFileMenu, setOpenFileMenu] = useState<string | null>(null);
  const [previewFile, setPreviewFile] = useState<DriveFile | null>(null);
  const [renamingFile, setRenamingFile] = useState<DriveFile | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const extensionPickerRef = useRef<HTMLDivElement>(null);
  const extensionSearchRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const previewDialogRef = useRef<HTMLDialogElement>(null);
  const renameDialogRef = useRef<HTMLDialogElement>(null);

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
    const dialog = renameDialogRef.current;
    if (!dialog) return;

    if (renamingFile && !dialog.open) dialog.showModal();
    else if (!renamingFile && dialog.open) dialog.close();
  }, [renamingFile]);

  useEffect(() => {
    if (!renamingFile) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setRenamingFile(null);
        setRenameError(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [renamingFile]);

  const availableExtensions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const file of driveFiles) {
      counts.set(file.extension, (counts.get(file.extension) ?? 0) + 1);
    }
    return [...counts].map(([name, count]) => ({ name, count }));
  }, [driveFiles]);

  const filteredExtensions = useMemo(() => {
    const query = extensionSearch.trim().toLowerCase().replace(/^\./, "");
    return availableExtensions
      .filter((extension) => extension.name.slice(1).includes(query))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [availableExtensions, extensionSearch]);

  const visibleFiles = useMemo(() => {
    const activeFilters = (Object.keys(filters) as FilterKey[]).filter(
      (key) => filters[key] !== initialFilters[key],
    );
    const query = driveSearch.trim().toLowerCase();
    return driveFiles
      .filter((file) => {
        if (file.folderId !== currentFolderId) return false;
        const matchesExtension =
          selectedExtensions.size === 0 ||
          selectedExtensions.has(file.extension);
        const matchesFilters = activeFilters.every((key) =>
          filterMatch(file, key, filters[key]),
        );
        const matchesSearch =
          query.length === 0 || file.name.toLowerCase().includes(query);
        return matchesExtension && matchesFilters && matchesSearch;
      })
      .sort((a, b) =>
        ascending
          ? a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
          : b.name.localeCompare(a.name, undefined, { sensitivity: "base" }),
      );
  }, [
    ascending,
    currentFolderId,
    driveFiles,
    driveSearch,
    filters,
    selectedExtensions,
  ]);

  const visibleFolders = folders
    .filter((folder) => folder.parentId === currentFolderId)
    .filter((folder) =>
      folder.name.toLowerCase().includes(driveSearch.trim().toLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const breadcrumbs: DriveFolder[] = [];
  let parentId = currentFolder?.parentId ?? null;
  while (parentId) {
    const parentFolder = folders.find((folder) => folder.id === parentId);
    if (!parentFolder) break;
    breadcrumbs.unshift(parentFolder);
    parentId = parentFolder.parentId;
  }

  const beginRename = (file: DriveFile) => {
    setOpenFileMenu(null);
    setRenameValue(file.name);
    setRenameError(null);
    setRenamingFile(file);
  };

  const submitRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!renamingFile) return;

    const nextName = renameValue.trim();
    const extension = renamingFile.extension.toLowerCase();
    if (!nextName || nextName.toLowerCase() === extension) {
      setRenameError("Enter a file name.");
      return;
    }
    if (/[\\/]/.test(nextName)) {
      setRenameError("File names cannot contain slashes.");
      return;
    }
    if (!nextName.toLowerCase().endsWith(extension)) {
      setRenameError(`Keep the ${renamingFile.extension} extension.`);
      return;
    }
    if (!nextName.slice(0, -extension.length).trim()) {
      setRenameError("Enter a name before the file extension.");
      return;
    }
    if (
      driveFiles.some(
        (file) =>
          file.id !== renamingFile.id &&
          file.folderId === renamingFile.folderId &&
          file.name.toLowerCase() === nextName.toLowerCase(),
      )
    ) {
      setRenameError("A file with this name already exists in this folder.");
      return;
    }

    setDriveFiles((current) =>
      current.map((file) =>
        file.id === renamingFile.id ? { ...file, name: nextName } : file,
      ),
    );
    setRenamingFile(null);
    setRenameError(null);
  };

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
          <Link
            aria-current="page"
            className={`${shell.navItem} ${shell.active}`}
            href="/my-drive"
          >
            <Folder aria-hidden="true" />
            My Drive
          </Link>
          <a className={shell.navItem} href="/recent">
            <Clock3 aria-hidden="true" />
            Recent
          </a>
          <a className={shell.navItem} href="/starred">
            <Star aria-hidden="true" />
            Starred
          </a>
          <a className={shell.navItem} href="#">
            <Trash2 aria-hidden="true" />
            Trash
          </a>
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
                  {availableExtensions.find((item) => item.name === extension)
                    ?.count ?? 0}
                </em>
                <X aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : (
          <p className={shell.hint}>
            Choose the extensions you want to see. Only extensions found in
            your drive are listed.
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
                    No extension matches “{extensionSearch.trim()}”.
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
              placeholder="Search in Drive"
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
                aria-expanded={titleMenuOpen}
                className={styles.titleButton}
                onClick={() => setTitleMenuOpen((open) => !open)}
                type="button"
              >
                <h1>{currentFolder?.name ?? "My Drive"}</h1>
                <ChevronDown aria-hidden="true" />
              </button>
              {titleMenuOpen && (
                <div className={styles.titlePopover} role="menu">
                  <button
                    onClick={() => setTitleMenuOpen(false)}
                    role="menuitem"
                    type="button"
                  >
                    My Drive
                  </button>
                  <button
                    onClick={() => setTitleMenuOpen(false)}
                    role="menuitem"
                    type="button"
                  >
                    Shared with me
                  </button>
                  <button
                    onClick={() => setTitleMenuOpen(false)}
                    role="menuitem"
                    type="button"
                  >
                    Starred
                  </button>
                </div>
              )}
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
                  {view === "list" && <Check aria-hidden="true" />}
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
              <div className={styles.infoWrap}>
                <button
                  aria-expanded={infoOpen}
                  aria-label="Drive information"
                  className={styles.iconButton}
                  onClick={() => setInfoOpen((open) => !open)}
                  type="button"
                >
                  <Info aria-hidden="true" />
                </button>
                {infoOpen && (
                  <div className={styles.infoPopover} role="status">
                    Files in this view belong to your GitDrive repository.
                  </div>
                )}
              </div>
            </div>
          </header>

          <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
            <Link href="/my-drive">My Drive</Link>
            {breadcrumbs.map((folder) => (
              <span className={styles.breadcrumbItem} key={folder.id}>
                <span aria-hidden="true">/</span>
                <Link href={`/my-drive/folders/${folder.id}`}>
                  {folder.name}
                </Link>
              </span>
            ))}
            {currentFolder && (
              <span aria-current="page" className={styles.breadcrumbItem}>
                <span aria-hidden="true">/</span>
                {currentFolder.name}
              </span>
            )}
          </nav>

          <section aria-label="Drive filters" className={styles.filters}>
            <div className={styles.aiWrap}>
              <button
                aria-expanded={aiOpen}
                className={styles.aiButton}
                onClick={() => setAiOpen((open) => !open)}
                type="button"
              >
                <Sparkles aria-hidden="true" />
                Ask AI
              </button>
              {aiOpen && (
                <div className={styles.aiPopover} role="status">
                  AI file search is coming soon.
                </div>
              )}
            </div>
            <span aria-hidden="true" className={styles.divider} />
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
                  <ChevronDown aria-hidden="true" />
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
          </section>

          {view === "list" ? (
            <section
              aria-label="Files in My Drive"
              className={styles.fileTable}
              role="table"
            >
              <div
                className={`${styles.tableRow} ${styles.tableHeader}`}
                role="row"
              >
                <div
                  aria-sort={ascending ? "ascending" : "descending"}
                  className={styles.nameHeaderCell}
                  role="columnheader"
                >
                  <button
                    aria-label={`Sort by name ${ascending ? "ascending" : "descending"}`}
                    className={styles.nameHeading}
                    onClick={() => setAscending((current) => !current)}
                    type="button"
                  >
                    Name
                    <span className={styles.sortIcon}>
                      <ArrowUp aria-hidden="true" />
                    </span>
                  </button>
                </div>
                <span role="columnheader">Owner</span>
                <span role="columnheader">Date modified</span>
                <span role="columnheader">File size</span>
                <span
                  aria-hidden="true"
                  className={styles.headerMenu}
                  role="columnheader"
                >
                  <List />
                </span>
              </div>

              {visibleFiles.map((file) => (
                <div className={styles.tableRow} key={file.id} role="row">
                  <span className={styles.fileName} role="cell">
                    <span className={styles.imageIcon}>
                      <FileImage aria-hidden="true" />
                    </span>
                    <span className={styles.fileNameText}>{file.name}</span>
                  </span>
                  <span className={styles.owner} role="cell">
                    <span aria-hidden="true" className={styles.ownerAvatar}>
                      RA
                    </span>
                    {file.owner}
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    {file.modified}
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    {file.size}
                  </span>
                  <div className={styles.fileMenuWrap} role="cell">
                    <button
                      aria-expanded={openFileMenu === file.id}
                      aria-label={`More options for ${file.name}`}
                      className={styles.moreButton}
                      onClick={() =>
                        setOpenFileMenu((open) =>
                          open === file.id ? null : file.id,
                        )
                      }
                      type="button"
                    >
                      <MoreVertical aria-hidden="true" />
                    </button>
                    {openFileMenu === file.id && (
                      <div className={styles.fileMenu} role="menu">
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            setPreviewFile(file);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          Preview
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => beginRename(file)}
                          role="menuitem"
                          type="button"
                        >
                          Rename
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {visibleFolders.map((folder) => (
                <div className={styles.tableRow} key={folder.id} role="row">
                  <Link
                    className={`${styles.fileName} ${styles.folderName}`}
                    href={`/my-drive/folders/${folder.id}`}
                    role="cell"
                  >
                    <Folder aria-hidden="true" className={styles.folderIcon} />
                    <span className={styles.fileNameText}>{folder.name}</span>
                  </Link>
                  <span className={styles.owner} role="cell">
                    <span aria-hidden="true" className={styles.ownerAvatar}>
                      RA
                    </span>
                    me
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    {folder.modified}
                  </span>
                  <span className={styles.fileMeta} role="cell">
                    —
                  </span>
                  <span role="cell" />
                </div>
              ))}
              {visibleFiles.length === 0 &&
                visibleFolders.length === 0 &&
                !folderNotFound && (
                <p className={styles.emptyState}>
                  No files match these filters.
                </p>
              )}
              {folderNotFound && (
                <p className={styles.emptyState}>
                  Folder not found. <Link href="/my-drive">Return to My Drive</Link>
                </p>
              )}
            </section>
          ) : (
            <section
              aria-label="Files in My Drive"
              className={styles.fileGrid}
            >
              {visibleFolders.map((folder) => (
                <Link
                  className={`${styles.fileCard} ${styles.folderCard}`}
                  href={`/my-drive/folders/${folder.id}`}
                  key={folder.id}
                >
                  <div className={styles.folderPreview}>
                    <Folder aria-hidden="true" />
                  </div>
                  <div className={styles.cardDetails}>
                    <Folder aria-hidden="true" className={styles.folderIcon} />
                    <span className={styles.cardName}>{folder.name}</span>
                  </div>
                  <span className={styles.cardMeta}>
                    Modified {folder.modified}
                  </span>
                </Link>
              ))}
              {visibleFiles.map((file) => (
                <article className={styles.fileCard} key={file.id}>
                  <div className={styles.imagePreview}>
                    <FileImage aria-hidden="true" />
                  </div>
                  <div className={styles.cardDetails}>
                    <span className={styles.imageIcon}>
                      <FileImage aria-hidden="true" />
                    </span>
                    <span className={styles.cardName}>{file.name}</span>
                    <button
                      aria-label={`More options for ${file.name}`}
                      className={styles.moreButton}
                      onClick={() =>
                        setOpenFileMenu((open) =>
                          open === file.id ? null : file.id,
                        )
                      }
                      type="button"
                    >
                      <MoreVertical aria-hidden="true" />
                    </button>
                    {openFileMenu === file.id && (
                      <div className={styles.fileMenu} role="menu">
                        <button
                          onClick={() => {
                            setOpenFileMenu(null);
                            setPreviewFile(file);
                          }}
                          role="menuitem"
                          type="button"
                        >
                          Preview
                        </button>
                        <button
                          onClick={() => setOpenFileMenu(null)}
                          role="menuitem"
                          type="button"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => beginRename(file)}
                          role="menuitem"
                          type="button"
                        >
                          Rename
                        </button>
                      </div>
                    )}
                  </div>
                  <span className={styles.cardMeta}>
                    {file.modified} · {file.size}
                  </span>
                </article>
              ))}
              {visibleFiles.length === 0 &&
                visibleFolders.length === 0 &&
                !folderNotFound && (
                <p className={styles.emptyState}>
                  No files match these filters.
                </p>
              )}
              {folderNotFound && (
                <p className={styles.emptyState}>
                  Folder not found. <Link href="/my-drive">Return to My Drive</Link>
                </p>
              )}
            </section>
          )}
        </div>
      </main>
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
                <FileImage aria-hidden="true" />
                <div>
                  <span>File preview</span>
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
                <FileImage aria-hidden="true" />
                <strong>Preview unavailable</strong>
                <p>
                  This demo file has no stored contents to display yet.
                </p>
              </div>
              <aside aria-label="File details" className={styles.previewDetails}>
                <h3>Details</h3>
                <dl>
                  <div>
                    <dt>Type</dt>
                    <dd>
                      {previewFile.type} ({previewFile.extension})
                    </dd>
                  </div>
                  <div>
                    <dt>Size</dt>
                    <dd>{previewFile.size}</dd>
                  </div>
                  <div>
                    <dt>Modified</dt>
                    <dd>{previewFile.modified}</dd>
                  </div>
                  <div>
                    <dt>Owner</dt>
                    <dd>{previewFile.owner}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          </>
        )}
      </dialog>
      <dialog
        aria-labelledby="rename-title"
        className={styles.renameDialog}
        onCancel={(event) => {
          event.preventDefault();
          setRenamingFile(null);
          setRenameError(null);
        }}
        onClose={() => {
          setRenamingFile(null);
          setRenameError(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setRenamingFile(null);
            setRenameError(null);
          }
        }}
        ref={renameDialogRef}
      >
        {renamingFile && (
          <form className={styles.renameForm} onSubmit={submitRename}>
            <header className={styles.renameHeader}>
              <div>
                <span>File actions</span>
                <h2 id="rename-title">Rename file</h2>
              </div>
              <button
                aria-label="Close rename dialog"
                className={styles.previewClose}
                onClick={() => {
                  setRenamingFile(null);
                  setRenameError(null);
                }}
                type="button"
              >
                <X aria-hidden="true" />
              </button>
            </header>
            <div className={styles.renameFields}>
              <label htmlFor="rename-file-input">File name</label>
              <input
                aria-describedby={
                  renameError
                    ? "rename-help rename-error"
                    : "rename-help"
                }
                aria-invalid={renameError !== null}
                autoFocus
                id="rename-file-input"
                maxLength={255}
                onChange={(event) => {
                  setRenameValue(event.target.value);
                  setRenameError(null);
                }}
                value={renameValue}
              />
              <p id="rename-help">
                Keep the {renamingFile.extension} extension.
              </p>
              {renameError && (
                <p className={styles.renameError} id="rename-error" role="alert">
                  {renameError}
                </p>
              )}
            </div>
            <footer className={styles.renameActions}>
              <button
                className={styles.renameCancel}
                onClick={() => {
                  setRenamingFile(null);
                  setRenameError(null);
                }}
                type="button"
              >
                Cancel
              </button>
              <button className={styles.renameSubmit} type="submit">
                Rename
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </div>
  );
}
