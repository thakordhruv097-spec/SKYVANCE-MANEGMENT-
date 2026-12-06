import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderPlus,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type {
  ClientItem,
  VaultFileType,
  VaultFolderItem,
  VaultItem,
} from '../types/dashboard';
import { formatDisplayDate } from '../utils/projectHelpers';
import { GlassFolder, type FolderArtTone } from './GlassFolder';
import { SkyvanceSelect, type SelectOption } from './SkyvanceSelect';

interface VaultViewProps {
  items: VaultItem[];
  folders: VaultFolderItem[];
  clients: ClientItem[];
  searchQuery: string;
  onAddVaultItems: (items: Omit<VaultItem, 'id'>[]) => void;
  onUpdateVaultItem: (id: string, updates: Partial<Omit<VaultItem, 'id'>>) => void;
  onDeleteVaultItem: (id: string) => void;
  onCreateFolder: (name: string, parentPath: string[]) => void;
  onDeleteFolder: (id: string) => void;
  onNotify: (msg: string) => void;
}

interface QueuedUploadFile {
  id: string;
  title: string;
  fileName: string;
  fileSize: string;
  fileType: VaultFileType;
  previewUrl?: string;
  contentText?: string;
}

const PATH_SEP = ' / ';

function samePath(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((seg, i) => seg === b[i]);
}

function isDescendantOrSelf(itemPath: string[], folderPath: string[]): boolean {
  return (
    itemPath.length >= folderPath.length &&
    folderPath.every((seg, i) => itemPath[i] === seg)
  );
}

function pathKey(path: string[]): string {
  return path.join(PATH_SEP);
}

function parsePathKey(key: string): string[] {
  return key ? key.split(PATH_SEP).filter(Boolean) : [];
}

function detectFileType(fileName: string, mimeType = ''): VaultFileType {
  const lower = fileName.toLowerCase();
  if (mimeType.startsWith('image/') || /\.(png|jpg|jpeg|webp|gif)$/i.test(lower)) {
    return 'Image';
  }
  if (mimeType === 'application/pdf' || lower.endsWith('.pdf')) {
    return 'PDF';
  }
  if (/\.(xlsx|xls|csv)$/i.test(lower)) {
    return 'Spreadsheet';
  }
  if (/\.(txt|md|json|log)$/i.test(lower)) {
    return 'Text';
  }
  return 'Document';
}

function renderFileIcon(fileType: VaultFileType, className = 'text-[#C0FF00]') {
  switch (fileType) {
    case 'Image':
      return <ImageIcon size={18} className={className} />;
    case 'Spreadsheet':
      return <FileSpreadsheet size={18} className={className} />;
    case 'PDF':
    case 'Text':
    case 'Document':
    default:
      return <FileText size={18} className={className} />;
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getTodayDisplay(): string {
  const now = new Date();
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  return formatDisplayDate(iso);
}

export const VaultView: React.FC<VaultViewProps> = ({
  items,
  folders,
  clients,
  searchQuery,
  onAddVaultItems,
  onUpdateVaultItem,
  onDeleteVaultItem,
  onCreateFolder,
  onDeleteFolder,
  onNotify,
}) => {
  const [currentPath, setCurrentPath] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [readDocId, setReadDocId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Create Subfolder modal state
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderError, setFolderError] = useState<string | null>(null);

  // Shared Upload / Edit Document modal state
  const [docModal, setDocModal] = useState<
    | { mode: 'upload' }
    | { mode: 'edit'; id: string }
    | null
  >(null);
  const [queuedFiles, setQueuedFiles] = useState<QueuedUploadFile[]>([]);
  const [formTitle, setFormTitle] = useState('');
  const [formFolderKey, setFormFolderKey] = useState(
    clients[0]?.name ?? 'Saheb Paper Pvt. Ltd.'
  );
  const [formFileName, setFormFileName] = useState('');
  const [formFileSize, setFormFileSize] = useState('');
  const [formFileType, setFormFileType] = useState<VaultFileType>('PDF');
  const [formPreviewUrl, setFormPreviewUrl] = useState('');
  const [formContentText, setFormContentText] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const selectedDoc = items.find((doc) => doc.id === readDocId) ?? null;
  const hasSearch = searchQuery.trim().length > 0;

  // All available folder paths for upload/edit dropdown
  const folderOptions = useMemo<SelectOption<string>[]>(() => {
    const keys = new Set<string>();
    folders.forEach((f) => {
      keys.add(pathKey([...f.parentPath, f.name]));
    });
    items.forEach((doc) => {
      if (doc.folderPath.length > 0) keys.add(pathKey(doc.folderPath));
    });
    clients.forEach((c) => {
      if (c.name) keys.add(c.name);
    });
    keys.add('Skyvance (own)');
    return Array.from(keys)
      .sort((a, b) => a.localeCompare(b))
      .map((k) => ({ value: k, label: k }));
  }, [folders, items, clients]);

  // Subfolders directly under currentPath (filtered by current page search)
  const childFolders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const direct = folders.filter((f) => samePath(f.parentPath, currentPath));
    return direct
      .map((folder) => {
        const fullPath = [...folder.parentPath, folder.name];
        const nestedFoldersCount = folders.filter((candidate) =>
          samePath(candidate.parentPath, fullPath)
        ).length;
        const subtreeDocs = items.filter((doc) =>
          isDescendantOrSelf(doc.folderPath, fullPath)
        );
        const matchesFolderSearch =
          !q ||
          folder.name.toLowerCase().includes(q) ||
          subtreeDocs.some(
            (doc) =>
              doc.title.toLowerCase().includes(q) ||
              doc.fileName.toLowerCase().includes(q)
          );
        if (!matchesFolderSearch) return null;

        const previews = subtreeDocs.slice(0, 2).map((doc) => ({
          title: doc.fileName || doc.title,
          meta: doc.fileSize || doc.fileType,
        }));
        return {
          id: folder.id,
          name: folder.name,
          fullPath,
          nestedFoldersCount,
          docCount: subtreeDocs.length,
          latestUpdated: subtreeDocs[0]?.updatedAt ?? 'Empty',
          previews,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [folders, items, currentPath, searchQuery]);

  // Documents strictly scoped to current page view (currentPath & its nested subfolders on search)
  const visibleDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return items.filter(
        (doc) =>
          isDescendantOrSelf(doc.folderPath, currentPath) &&
          (doc.title.toLowerCase().includes(q) ||
            doc.fileName.toLowerCase().includes(q) ||
            pathKey(doc.folderPath).toLowerCase().includes(q) ||
            (doc.notes ?? '').toLowerCase().includes(q))
      );
    }
    return items.filter((doc) => samePath(doc.folderPath, currentPath));
  }, [items, currentPath, searchQuery]);

  // Current open folder record (for optional empty-folder delete)
  const currentFolderRecord = useMemo(() => {
    if (currentPath.length === 0) return null;
    const parent = currentPath.slice(0, -1);
    const name = currentPath[currentPath.length - 1];
    return (
      folders.find((f) => f.name === name && samePath(f.parentPath, parent)) ??
      null
    );
  }, [folders, currentPath]);

  const resetModalForm = (targetPath?: string[]) => {
    const effective =
      targetPath && targetPath.length > 0
        ? targetPath
        : currentPath.length > 0
        ? currentPath
        : [clients[0]?.name ?? 'Saheb Paper Pvt. Ltd.'];
    setQueuedFiles([]);
    setFormTitle('');
    setFormFolderKey(pathKey(effective));
    setFormFileName('');
    setFormFileSize('');
    setFormFileType('PDF');
    setFormPreviewUrl('');
    setFormContentText('');
    setFormNotes('');
    setFileError(null);
  };

  const openUploadModal = (targetPath?: string[]) => {
    resetModalForm(targetPath);
    setDocModal({ mode: 'upload' });
  };

  const openEditModal = (doc: VaultItem) => {
    setReadDocId(null);
    setConfirmDeleteId(null);
    setFileError(null);
    setQueuedFiles([]);
    setFormTitle(doc.title);
    setFormFolderKey(pathKey(doc.folderPath));
    setFormFileName(doc.fileName);
    setFormFileSize(doc.fileSize);
    setFormFileType(doc.fileType);
    setFormPreviewUrl(doc.previewUrl ?? '');
    setFormContentText(doc.contentText ?? '');
    setFormNotes(doc.notes ?? '');
    setDocModal({ mode: 'edit', id: doc.id });
  };

  const handleFilePick = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const picked = Array.from(fileList);
    setFileError(null);

    if (docModal?.mode === 'edit') {
      const file = picked[0];
      const detectedType = detectFileType(file.name, file.type);
      setFormFileName(file.name);
      setFormFileSize(formatSize(file.size));
      setFormFileType(detectedType);

      if (!formTitle.trim()) {
        setFormTitle(file.name.replace(/\.[^.]+$/, ''));
      }

      if (detectedType === 'Image') {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') setFormPreviewUrl(reader.result);
        };
        reader.readAsDataURL(file);
        setFormContentText('');
      } else if (detectedType === 'PDF') {
        setFormPreviewUrl(URL.createObjectURL(file));
        setFormContentText('');
      } else if (detectedType === 'Text' || /\.(csv|json|txt|md)$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setFormContentText(reader.result.slice(0, 12000));
          }
        };
        reader.readAsText(file);
        setFormPreviewUrl('');
      } else {
        setFormPreviewUrl('');
        setFormContentText('');
      }
      return;
    }

    // Batch multi-file queueing for Upload mode
    const batchEntries: QueuedUploadFile[] = picked.map((file, idx) => {
      const detectedType = detectFileType(file.name, file.type);
      const id = `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: QueuedUploadFile = {
        id,
        title: file.name.replace(/\.[^.]+$/, ''),
        fileName: file.name,
        fileSize: formatSize(file.size),
        fileType: detectedType,
        previewUrl: detectedType === 'PDF' ? URL.createObjectURL(file) : undefined,
      };

      if (detectedType === 'Image') {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const url = reader.result;
            setQueuedFiles((prev) =>
              prev.map((item) => (item.id === id ? { ...item, previewUrl: url } : item))
            );
          }
        };
        reader.readAsDataURL(file);
      } else if (detectedType === 'Text' || /\.(csv|json|txt|md)$/i.test(file.name)) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const txt = reader.result.slice(0, 12000);
            setQueuedFiles((prev) =>
              prev.map((item) => (item.id === id ? { ...item, contentText: txt } : item))
            );
          }
        };
        reader.readAsText(file);
      }

      return entry;
    });

    setQueuedFiles((prev) => {
      const next = [...prev, ...batchEntries];
      if (next.length === 1 && !formTitle.trim()) {
        setFormTitle(next[0].title);
      } else if (next.length > 1) {
        setFormTitle('');
      }
      return next;
    });

    if (uploadInputRef.current) {
      uploadInputRef.current.value = '';
    }
  };

  const handleRemoveQueuedFile = (id: string) => {
    setQueuedFiles((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 1) {
        setFormTitle(next[0].title);
      }
      return next;
    });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docModal) return;

    const targetPath = parsePathKey(formFolderKey);

    if (docModal.mode === 'upload') {
      if (queuedFiles.length === 0) {
        setFileError('Please select or drop at least one file first — upload is required.');
        return;
      }

      const today = getTodayDisplay();
      const payload: Omit<VaultItem, 'id'>[] = queuedFiles.map((q) => ({
        title:
          queuedFiles.length === 1 && formTitle.trim()
            ? formTitle.trim()
            : q.title,
        folderPath: targetPath,
        fileName: q.fileName,
        fileSize: q.fileSize,
        fileType: q.fileType,
        updatedAt: today,
        previewUrl: q.previewUrl,
        contentText: q.contentText,
      }));

      onAddVaultItems(payload);
      if (!samePath(currentPath, targetPath)) {
        setCurrentPath(targetPath);
      }
    } else {
      if (!formFileName.trim()) {
        setFileError('Please select or drop a file first.');
        return;
      }
      const cleanTitle =
        formTitle.trim() || formFileName.replace(/\.[^.]+$/, '');
      onUpdateVaultItem(docModal.id, {
        title: cleanTitle,
        folderPath: targetPath,
        fileName: formFileName.trim(),
        fileSize: formFileSize || 'Ready',
        fileType: formFileType,
        updatedAt: getTodayDisplay(),
        notes: formNotes.trim() || undefined,
        previewUrl: formPreviewUrl || undefined,
        contentText: formContentText.trim() || undefined,
      });
    }

    setDocModal(null);
    resetModalForm();
  };

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) {
      setFolderError('Enter a folder name.');
      return;
    }
    if (clean.includes('/')) {
      setFolderError('Folder name cannot contain "/".');
      return;
    }
    const duplicate = folders.some(
      (f) =>
        samePath(f.parentPath, currentPath) &&
        f.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      setFolderError('A folder with this name already exists here.');
      return;
    }

    onCreateFolder(clean, currentPath);
    setNewFolderName('');
    setFolderError(null);
    setFolderModalOpen(false);
  };

  const handleDownload = (doc: VaultItem) => {
    if (doc.previewUrl) {
      const link = document.createElement('a');
      link.href = doc.previewUrl;
      link.download = doc.fileName || `${doc.title}.pdf`;
      link.click();
      return;
    }

    const body = [
      doc.title,
      `Folder: ${pathKey(doc.folderPath)}`,
      `File: ${doc.fileName} (${doc.fileSize})`,
      `Updated: ${doc.updatedAt}`,
      doc.notes ? `\nNotes:\n${doc.notes}` : '',
      doc.contentText ? `\nContent:\n${doc.contentText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.fileName || `${doc.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded "${doc.fileName}"`);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Bar: Interactive Breadcrumb + New Folder + Upload Document */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {currentPath.length > 0 ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setCurrentPath((prev) => prev.slice(0, -1));
                  setConfirmDeleteId(null);
                }}
                aria-label="Back to parent folder"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#282828] bg-[#161616] text-[#F2F3F5] hover:border-[#8C9199]/60 hover:bg-[#222222]"
              >
                <ArrowLeft size={16} />
              </button>
              <nav
                aria-label="Vault folder breadcrumb"
                className="flex min-w-0 flex-wrap items-center gap-1.5 text-[16px] font-extrabold sm:text-[18px]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentPath([]);
                    setConfirmDeleteId(null);
                  }}
                  className="text-[#8C9199] hover:text-[#FFFFFF]"
                >
                  Vault
                </button>
                {currentPath.map((seg, idx) => {
                  const isLast = idx === currentPath.length - 1;
                  return (
                    <React.Fragment key={`${seg}-${idx}`}>
                      <span className="text-[#555555]">/</span>
                      {isLast ? (
                        <span className="truncate text-[#FFFFFF]">{seg}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentPath(currentPath.slice(0, idx + 1));
                            setConfirmDeleteId(null);
                          }}
                          className="truncate text-[#8C9199] hover:text-[#FFFFFF]"
                        >
                          {seg}
                        </button>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <h2 className="text-[20px] font-extrabold text-[#FFFFFF] sm:text-[22px]">
                Vault
              </h2>
              <span className="rounded-full border border-[#282828] bg-[#161616] px-2.5 py-0.5 text-[12px] font-bold text-[#8C9199]">
                {hasSearch
                  ? `${visibleDocs.length} found`
                  : `${items.length} ${items.length === 1 ? 'document' : 'documents'}`}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(currentPath.length > 0 || hasSearch) && visibleDocs.length > 0 && (
            <div
              className="flex items-center gap-1 rounded-full border border-[#282828] bg-[#161616] p-1"
              role="group"
              aria-label="Vault view mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Vault grid view"
                aria-pressed={viewMode === 'grid'}
                className={`flex h-8 w-9 items-center justify-center rounded-full transition ${
                  viewMode === 'grid'
                    ? 'bg-[#F2F3F5] text-[#0E0E0E]'
                    : 'text-[#8C9199] hover:text-[#FFFFFF]'
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Vault list view"
                aria-pressed={viewMode === 'list'}
                className={`flex h-8 w-9 items-center justify-center rounded-full transition ${
                  viewMode === 'list'
                    ? 'bg-[#F2F3F5] text-[#0E0E0E]'
                    : 'text-[#8C9199] hover:text-[#FFFFFF]'
                }`}
              >
                <List size={15} />
              </button>
            </div>
          )}

          {!hasSearch && (
            <button
              type="button"
              onClick={() => {
                setNewFolderName('');
                setFolderError(null);
                setFolderModalOpen(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#282828] bg-[#161616] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:border-[#8C9199]/60 hover:bg-[#222222]"
            >
              <FolderPlus size={15} />
              <span>New Folder</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openUploadModal()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C0FF00] bg-[#C0FF00] px-5 py-2 text-[13px] font-extrabold text-[#0E0E0E] shadow-[0_6px_22px_rgba(192,255,0,0.22)] hover:brightness-105"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Subfolders at Current Level */}
      {childFolders.length > 0 && (
        <section aria-label="Vault folders" className="py-4 sm:py-6">
          {currentPath.length > 0 && visibleDocs.length > 0 && (
            <h3 className="mb-5 text-[12px] font-bold uppercase tracking-wider text-[#787878]">
              Folders
            </h3>
          )}
          <div className="mx-auto grid max-w-[1140px] grid-cols-1 items-end justify-items-center gap-x-10 gap-y-14 md:grid-cols-2 xl:grid-cols-3">
            {childFolders.map((folder, idx) => {
              const tone = idx % 2 === 0 ? 'dark' : 'frosted';
              const arts: FolderArtTone[] = ['aurora', 'verdant', 'ember', 'dusk'];
              const metaParts = [];
              if (folder.nestedFoldersCount > 0) {
                metaParts.push(
                  `${folder.nestedFoldersCount} ${
                    folder.nestedFoldersCount === 1 ? 'folder' : 'folders'
                  }`
                );
              }
              metaParts.push(
                `${folder.docCount} ${
                  folder.docCount === 1 ? 'document' : 'documents'
                }`
              );
              metaParts.push(folder.latestUpdated);

              return (
                <GlassFolder
                  key={folder.id}
                  label={folder.name}
                  meta={metaParts.join(' · ')}
                  tone={tone}
                  art={arts[idx % arts.length]}
                  files={folder.previews}
                  appearDelay={idx * 80}
                  icon={
                    <Folder
                      size={14}
                      className={
                        tone === 'frosted' ? 'text-[#111214]' : 'text-[#C0FF00]'
                      }
                    />
                  }
                  onOpen={() => {
                    setCurrentPath(folder.fullPath);
                    setConfirmDeleteId(null);
                  }}
                  onQuickAdd={() => openUploadModal(folder.fullPath)}
                  quickAddLabel={`Upload document to ${folder.name}`}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Documents at Current Level (or Search Results) */}
      {(currentPath.length > 0 || hasSearch) && (
        <motion.div
          key={`${pathKey(currentPath)}-${hasSearch ? searchQuery : 'docs'}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          {visibleDocs.length === 0 ? (
            childFolders.length === 0 ? (
              <div className="cd flex flex-col items-center justify-center gap-3 py-14 text-center">
                <p className="text-[16px] font-extrabold text-[#FFFFFF]">
                  {hasSearch ? 'No matching documents found' : 'This folder is empty'}
                </p>
                <p className="max-w-md text-[13.5px] font-medium text-[#787878]">
                  {hasSearch
                    ? 'Try a different document name or folder keyword.'
                    : 'Create a subfolder inside or upload your first document here.'}
                </p>
                {!hasSearch && (
                  <div className="mt-1 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setNewFolderName('');
                        setFolderError(null);
                        setFolderModalOpen(true);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#282828] bg-[#222222] px-5 py-2 text-[13.5px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
                    >
                      <FolderPlus size={15} />
                      <span>New Folder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openUploadModal()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C0FF00] px-5 py-2 text-[13.5px] font-extrabold text-[#0E0E0E]"
                    >
                      <Plus size={15} />
                      <span>Upload Document</span>
                    </button>
                    {currentFolderRecord && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteFolder(currentFolderRecord.id);
                          setCurrentPath((prev) => prev.slice(0, -1));
                        }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#FF5A52]/35 bg-[#1B1212] px-5 py-2 text-[13.5px] font-bold text-[#FCA5A5] hover:border-[#FF5A52]/65"
                      >
                        <Trash2 size={14} />
                        <span>Delete Folder</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : null
          ) : viewMode === 'grid' ? (
            <div>
              {childFolders.length > 0 && !hasSearch && (
                <h3 className="mb-3 text-[12px] font-bold uppercase tracking-wider text-[#787878]">
                  Documents
                </h3>
              )}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {visibleDocs.map((doc) => {
                  const isConfirmDelete = confirmDeleteId === doc.id;
                  return (
                    <article
                      key={doc.id}
                      className="cd flex flex-col gap-3 p-4 transition hover:border-[#3A3D42]"
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setReadDocId(doc.id)}
                          className="group flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span className="tile shrink-0 transition group-hover:border-[#C0FF00]/50">
                            {renderFileIcon(doc.fileType)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <h3
                              className="truncate text-[14.5px] font-extrabold text-[#FFFFFF] transition group-hover:text-[#C0FF00]"
                              title={doc.title}
                            >
                              {doc.title}
                            </h3>
                            <p className="truncate text-[12px] font-medium text-[#787878]">
                              {hasSearch
                                ? `${pathKey(doc.folderPath)} · ${doc.fileSize}`
                                : `${doc.fileType} · ${doc.fileSize}`}
                            </p>
                          </div>
                        </button>
                      </div>

                      {doc.previewUrl && doc.fileType === 'Image' && (
                        <button
                          type="button"
                          onClick={() => setReadDocId(doc.id)}
                          className="relative h-28 w-full overflow-hidden rounded-[14px] border border-[#282828] bg-[#0E0E0E]"
                        >
                          <img
                            src={doc.previewUrl}
                            alt={doc.title}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <span className="text-[11.5px] font-semibold text-[#787878]">
                          {doc.updatedAt}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReadDocId(doc.id)}
                            aria-label={`Read ${doc.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-3.5 text-[12px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                          >
                            <Eye size={13} />
                            <span>Read</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(doc)}
                            aria-label={`Edit ${doc.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-[#282828] bg-[#1E1E1E] px-3 text-[12px] font-bold text-[#F2F3F5] hover:border-[#8C9199]/60 hover:bg-[#282828]"
                          >
                            <Pencil size={12} />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isConfirmDelete) {
                                onDeleteVaultItem(doc.id);
                                setConfirmDeleteId(null);
                              } else {
                                setConfirmDeleteId(doc.id);
                              }
                            }}
                            aria-label={
                              isConfirmDelete
                                ? `Confirm delete ${doc.title}`
                                : `Delete ${doc.title}`
                            }
                            className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[12px] font-bold transition ${
                              isConfirmDelete
                                ? 'border-[#FF5A52] bg-[#FF5A52] text-[#FFFFFF]'
                                : 'border-[#FF5A52]/30 bg-[#1B1212] text-[#FCA5A5] hover:border-[#FF5A52]/65'
                            }`}
                          >
                            <Trash2 size={12} />
                            {isConfirmDelete && <span>Confirm</span>}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Clean Document List View */
            <div className="cd p-4 xl:p-5">
              <div className="hidden pb-2 text-[11.5px] font-bold uppercase tracking-wider text-[#787878] lg:grid lg:grid-cols-[minmax(0,2fr)_180px_90px_110px_190px] lg:gap-3">
                <span>Document</span>
                <span>Folder</span>
                <span>Size</span>
                <span>Updated</span>
                <span className="text-right">Actions</span>
              </div>
              {visibleDocs.map((doc) => {
                const isConfirmDelete = confirmDeleteId === doc.id;
                return (
                  <div
                    key={doc.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[#282828] py-3.5 lg:grid-cols-[minmax(0,2fr)_180px_90px_110px_190px]"
                  >
                    <button
                      type="button"
                      onClick={() => setReadDocId(doc.id)}
                      className="group flex min-w-0 items-center gap-3 text-left"
                    >
                      <span className="tile transition group-hover:border-[#C0FF00]/50">
                        {renderFileIcon(doc.fileType)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="pn truncate group-hover:text-[#C0FF00]">
                          {doc.title}
                        </div>
                        <div className="pc truncate">{doc.fileName}</div>
                      </div>
                    </button>

                    <div className="hidden truncate text-[13px] font-semibold text-[#8C9199] lg:block">
                      {pathKey(doc.folderPath)}
                    </div>

                    <div className="hidden text-[13px] font-bold text-[#F2F3F5] lg:block">
                      {doc.fileSize}
                    </div>

                    <div className="hidden text-[12.5px] font-semibold text-[#787878] lg:block">
                      {doc.updatedAt}
                    </div>

                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReadDocId(doc.id)}
                        className="rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-3.5 py-1.5 text-[12px] font-extrabold text-[#0E0E0E]"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(doc)}
                        aria-label={`Edit ${doc.title}`}
                        className="rounded-full border border-[#282828] bg-[#1E1E1E] px-3 py-1.5 text-[12px] font-bold text-[#F2F3F5]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isConfirmDelete) {
                            onDeleteVaultItem(doc.id);
                            setConfirmDeleteId(null);
                          } else {
                            setConfirmDeleteId(doc.id);
                          }
                        }}
                        aria-label={
                          isConfirmDelete
                            ? `Confirm delete ${doc.title}`
                            : `Delete ${doc.title}`
                        }
                        className={`rounded-full border px-2.5 py-1.5 text-[12px] font-bold ${
                          isConfirmDelete
                            ? 'border-[#FF5A52] bg-[#FF5A52] text-[#FFFFFF]'
                            : 'border-[#FF5A52]/30 bg-[#1B1212] text-[#FCA5A5]'
                        }`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* Create Folder Modal (supports Root & Nested Subfolders) */}
      {folderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setFolderModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create Folder"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] overflow-hidden rounded-[26px] border border-[#282828] bg-[#161616] shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex items-center justify-between border-b border-[#282828] px-6 py-4">
              <div>
                <h3 className="text-[18px] font-extrabold text-[#FFFFFF]">
                  Create Folder
                </h3>
                <p className="mt-0.5 text-[12px] font-medium text-[#787878]">
                  Location:{' '}
                  {currentPath.length > 0
                    ? `Vault / ${pathKey(currentPath)}`
                    : 'Vault (Root)'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close create folder modal"
                onClick={() => setFolderModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[#F2F3F5] hover:bg-[#282828]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateFolderSubmit} className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="new-folder-name"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Folder name <span className="text-[#C0FF00]">*</span>
                </label>
                <input
                  id="new-folder-name"
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => {
                    setNewFolderName(e.target.value);
                    setFolderError(null);
                  }}
                  placeholder="e.g. Contracts, GST Bills, 2026"
                  className={`min-h-[46px] w-full rounded-full border bg-[#0E0E0E] px-4 py-2.5 text-[14px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65 ${
                    folderError ? 'border-[#FF5A52]' : 'border-[#282828]'
                  }`}
                />
                {folderError && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    {folderError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setFolderModalOpen(false)}
                  className="min-h-[42px] rounded-full border border-[#282828] bg-[#222222] px-5 py-2 text-[13px] font-bold text-[#C9CDD3]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-full bg-[#C0FF00] px-5 py-2 text-[13px] font-extrabold text-[#0E0E0E]"
                >
                  Create Folder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Read Document Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => {
            setReadDocId(null);
            setConfirmDeleteId(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={`Read ${selectedDoc.title}`}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[28px] border border-[#282828] bg-[#161616] shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#282828] px-6 py-4">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#C0FF00]/30 bg-[#C0FF00]/10">
                  {renderFileIcon(selectedDoc.fileType)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-[18px] font-extrabold text-[#FFFFFF]">
                      {selectedDoc.title}
                    </h3>
                    <span className="rounded-full border border-[#282828] bg-[#222222] px-2.5 py-0.5 text-[11px] font-bold text-[#F2F3F5]">
                      {selectedDoc.fileType}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] font-medium text-[#787878]">
                    {pathKey(selectedDoc.folderPath)} · {selectedDoc.fileName} (
                    {selectedDoc.fileSize}) · {selectedDoc.updatedAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close document reader"
                onClick={() => {
                  setReadDocId(null);
                  setConfirmDeleteId(null);
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[#F2F3F5] hover:bg-[#282828]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {selectedDoc.previewUrl && selectedDoc.fileType === 'Image' && (
                <div className="overflow-hidden rounded-[20px] border border-[#282828] bg-[#0E0E0E]">
                  <img
                    src={selectedDoc.previewUrl}
                    alt={selectedDoc.title}
                    className="max-h-[360px] w-full object-contain"
                  />
                </div>
              )}

              {selectedDoc.previewUrl && selectedDoc.fileType === 'PDF' && (
                <iframe
                  title={selectedDoc.title}
                  src={selectedDoc.previewUrl}
                  className="h-[360px] w-full rounded-[20px] border border-[#282828] bg-[#0E0E0E]"
                />
              )}

              {selectedDoc.contentText && (
                <div className="rounded-[20px] border border-[#282828] bg-[#0E0E0E] p-4">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#787878]">
                    Document Content
                  </div>
                  <pre className="max-h-[280px] overflow-auto whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-[#E5E7EB]">
                    {selectedDoc.contentText}
                  </pre>
                </div>
              )}

              {!selectedDoc.previewUrl && !selectedDoc.contentText && (
                <div className="rounded-[20px] border border-[#282828] bg-[#0E0E0E] p-5">
                  <div className="flex items-center gap-3">
                    {renderFileIcon(selectedDoc.fileType)}
                    <div>
                      <div className="text-[14px] font-extrabold text-[#FFFFFF]">
                        {selectedDoc.fileName}
                      </div>
                      <div className="text-[12px] font-medium text-[#787878]">
                        {selectedDoc.fileType} · {selectedDoc.fileSize} · Folder:{' '}
                        {pathKey(selectedDoc.folderPath)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedDoc.notes && (
                <div className="rounded-[18px] border border-[#282828] bg-[#111111] p-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#787878]">
                    Notes / Summary
                  </div>
                  <p className="mt-1 text-[13.5px] font-medium leading-relaxed text-[#C9CDD3]">
                    {selectedDoc.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#282828] px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedDoc)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#282828] bg-[#222222] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
                >
                  <Pencil size={14} />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (confirmDeleteId === selectedDoc.id) {
                      onDeleteVaultItem(selectedDoc.id);
                      setReadDocId(null);
                      setConfirmDeleteId(null);
                    } else {
                      setConfirmDeleteId(selectedDoc.id);
                    }
                  }}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition ${
                    confirmDeleteId === selectedDoc.id
                      ? 'border-[#FF5A52] bg-[#FF5A52] text-[#FFFFFF]'
                      : 'border-[#FF5A52]/35 bg-[#1B1212] text-[#FCA5A5] hover:border-[#FF5A52]/65'
                  }`}
                >
                  <Trash2 size={14} />
                  <span>
                    {confirmDeleteId === selectedDoc.id ? 'Confirm Delete' : 'Delete'}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDownload(selectedDoc)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#282828] bg-[#222222] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
                >
                  <Download size={14} />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReadDocId(null)}
                  className="min-h-[42px] rounded-full bg-[#C0FF00] px-5 py-2 text-[13.5px] font-extrabold text-[#0E0E0E]"
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Upload / Edit Document Modal */}
      {docModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setDocModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              docModal.mode === 'upload' ? 'Upload Documents' : 'Edit Document'
            }
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[28px] border border-[#282828] bg-[#161616] shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
          >
            <div className="flex items-center justify-between border-b border-[#282828] px-6 py-4">
              <h3 className="text-[19px] font-extrabold text-[#FFFFFF]">
                {docModal.mode === 'upload' ? 'Upload Documents' : 'Edit Document'}
              </h3>
              <button
                type="button"
                aria-label="Close document modal"
                onClick={() => setDocModal(null)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[#F2F3F5] hover:bg-[#282828]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                {/* Required Multi-File Dropzone */}
                <div>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFilePick(e.dataTransfer.files);
                    }}
                    onClick={() => uploadInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[18px] border border-dashed bg-[#0E0E0E] p-5 text-center transition ${
                      fileError
                        ? 'border-[#FF5A52]'
                        : (docModal.mode === 'upload'
                            ? queuedFiles.length > 0
                            : Boolean(formFileName))
                        ? 'border-[#C0FF00]/65'
                        : 'border-[#383838] hover:border-[#C0FF00]/65'
                    }`}
                  >
                    <UploadCloud
                      size={22}
                      className={fileError ? 'text-[#FF5A52]' : 'text-[#C0FF00]'}
                    />
                    <div className="text-[13.5px] font-bold text-[#F2F3F5]">
                      {docModal.mode === 'upload'
                        ? queuedFiles.length > 0
                          ? `${queuedFiles.length} ${
                              queuedFiles.length === 1 ? 'file' : 'files'
                            } selected · Click to add more`
                          : 'Select or drop one or many files *'
                        : formFileName
                        ? `${formFileName} (${formFileSize || 'Ready'})`
                        : 'Select replacement file *'}
                    </div>
                    <div className="text-[11.5px] font-medium text-[#787878]">
                      PDF, PNG/JPG, Word, Excel, CSV, TXT
                    </div>
                    <input
                      ref={uploadInputRef}
                      id="doc-file-input"
                      type="file"
                      multiple={docModal.mode === 'upload'}
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.csv,.txt,.md"
                      onChange={(e) => handleFilePick(e.target.files)}
                      className="hidden"
                    />
                  </div>
                  {fileError && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]"
                    >
                      {fileError}
                    </p>
                  )}
                </div>

                {/* Selected Multi-File Queue */}
                {docModal.mode === 'upload' && queuedFiles.length > 0 && (
                  <div
                    aria-label="Selected files queue"
                    className="max-h-40 space-y-2 overflow-y-auto rounded-[16px] border border-[#282828] bg-[#111111] p-3"
                  >
                    {queuedFiles.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-center justify-between gap-2 rounded-[12px] border border-[#242424] bg-[#0E0E0E] px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {renderFileIcon(q.fileType)}
                          <span className="truncate text-[13px] font-bold text-[#F2F3F5]">
                            {q.fileName}
                          </span>
                          <span className="shrink-0 text-[11.5px] font-semibold text-[#787878]">
                            {q.fileSize}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQueuedFile(q.id)}
                          aria-label={`Remove ${q.fileName}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8C9199] hover:bg-[#222222] hover:text-[#FFFFFF]"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {(docModal.mode === 'edit' || queuedFiles.length <= 1) && (
                  <div>
                    <label
                      htmlFor="doc-title"
                      className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                    >
                      Document title
                    </label>
                    <input
                      id="doc-title"
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="Auto-fills from file name"
                      className="min-h-[46px] w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-4 py-2.5 text-[14px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                    />
                  </div>
                )}

                <SkyvanceSelect
                  label="Folder"
                  value={formFolderKey}
                  options={folderOptions}
                  onChange={setFormFolderKey}
                />

                {docModal.mode === 'edit' && formContentText && (
                  <div>
                    <label
                      htmlFor="doc-content-text"
                      className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                    >
                      Document Text
                    </label>
                    <textarea
                      id="doc-content-text"
                      rows={4}
                      value={formContentText}
                      onChange={(e) => setFormContentText(e.target.value)}
                      className="w-full resize-y rounded-[18px] border border-[#282828] bg-[#0E0E0E] p-3.5 font-mono text-[12.5px] text-[#F2F3F5] outline-none focus:border-[#C0FF00]/65"
                    />
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[#282828] bg-[#161616] px-6 py-4">
                <button
                  type="button"
                  onClick={() => setDocModal(null)}
                  className="min-h-[44px] rounded-full border border-[#282828] bg-[#222222] px-5 py-2 text-[13.5px] font-bold text-[#C9CDD3]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-full bg-[#C0FF00] px-6 py-2 text-[13.5px] font-extrabold text-[#0E0E0E] shadow-[0_6px_20px_rgba(192,255,0,0.24)] hover:brightness-105"
                >
                  {docModal.mode === 'upload'
                    ? queuedFiles.length > 1
                      ? `Upload ${queuedFiles.length} Documents`
                      : 'Upload Document'
                    : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
