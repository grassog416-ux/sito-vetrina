import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  ImageOff,
  LogOut,
  Plus,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  BRAND_LOGO_SRC,
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  DEFAULT_SITE_SETTINGS,
  sanitizeExternalUrl,
} from '@/src/config/contact';
import { compressImageForUpload, validateImageFile } from '@/src/lib/imageCompression';
import {
  fetchAllGalleryAdmin,
  fetchSiteSettings,
  isSupabaseConfigured,
  removeFromGalleryStorage,
  saveSiteSettings,
  supabase,
  uploadToGalleryStorage,
} from '@/src/lib/supabase';
import type { GalleryItem, ServiceCategory, SiteSettings } from '@/src/types';

type AdminTab = 'galleria' | 'impostazioni';

interface ToastState {
  id: number;
  type: 'success' | 'error';
  message: string;
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('galleria');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadCategory, setUploadCategory] = useState<ServiceCategory>('wrap');
  const [uploadFeatured, setUploadFeatured] = useState(false);
  const [uploadVisible, setUploadVisible] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });

  // Edit modal state
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<ServiceCategory>('wrap');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editVisible, setEditVisible] = useState(true);
  const [editReplacementFile, setEditReplacementFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirmation state
  const [deletingItem, setDeletingItem] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Drag & drop reorder state
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  }, []);

  // Auth protection
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      navigate('/admin/login', { replace: true });
      return;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (!data.session) {
        navigate('/admin/login', { replace: true });
      } else {
        setAuthReady(true);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/admin/login', { replace: true });
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [navigate]);

  const loadAdminData = useCallback(async () => {
    setLoadingItems(true);
    try {
      const [galleryRows, loadedSettings] = await Promise.all([
        fetchAllGalleryAdmin(),
        fetchSiteSettings(),
      ]);
      setItems(galleryRows);
      setSettings(loadedSettings);
    } catch {
      showToast('error', 'Errore durante il caricamento dei dati.');
    } finally {
      setLoadingItems(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authReady) {
      void loadAdminData();
    }
  }, [authReady, loadAdminData]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    navigate('/admin/login', { replace: true });
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid: File[] = [];
    for (const file of Array.from(fileList)) {
      const err = validateImageFile(file);
      if (err) {
        showToast('error', err);
      } else {
        valid.push(file);
      }
    }
    if (valid.length > 0) {
      setSelectedFiles((prev) => [...prev, ...valid]);
    }
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || selectedFiles.length === 0) return;

    setUploading(true);
    setUploadProgress({ current: 0, total: selectedFiles.length });

    let nextOrder =
      items.length > 0
        ? Math.max(...items.map((item) => item.sort_order)) + 1
        : 0;

    let uploadedCount = 0;

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setUploadProgress({ current: i + 1, total: selectedFiles.length });

        const compressed = await compressImageForUpload(file);
        const { path, publicUrl } = await uploadToGalleryStorage(
          compressed.blob,
          compressed.extension,
          uploadCategory
        );

        const baseTitle = uploadTitle.trim();
        const computedTitle =
          baseTitle && selectedFiles.length > 1
            ? `${baseTitle} (${i + 1})`
            : baseTitle || null;

        const { error: insertError } = await supabase.from('gallery_items').insert({
          title: computedTitle,
          description: uploadDescription.trim() || null,
          category: uploadCategory,
          image_path: path,
          image_url: publicUrl,
          is_featured: uploadFeatured,
          is_visible: uploadVisible,
          sort_order: nextOrder++,
        });

        if (insertError) {
          await removeFromGalleryStorage(path).catch(() => {});
          throw insertError;
        }

        uploadedCount++;
      }

      setSelectedFiles([]);
      setUploadTitle('');
      setUploadDescription('');
      setUploadFeatured(false);
      setUploadVisible(true);
      if (fileInputRef.current) fileInputRef.current.value = '';

      await loadAdminData();
      showToast(
        'success',
        uploadedCount === 1
          ? 'Foto caricata con successo'
          : `${uploadedCount} foto caricate con successo`
      );
    } catch {
      showToast('error', 'Errore durante il caricamento');
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const openEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setEditTitle(item.title ?? '');
    setEditDescription(item.description ?? '');
    setEditCategory(item.category);
    setEditFeatured(item.is_featured);
    setEditVisible(item.is_visible);
    setEditReplacementFile(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingItem) return;

    setSavingEdit(true);
    let newPath = editingItem.image_path;
    let newUrl = editingItem.image_url;
    let uploadedNewPath: string | null = null;

    try {
      if (editReplacementFile) {
        const compressed = await compressImageForUpload(editReplacementFile);
        const uploaded = await uploadToGalleryStorage(
          compressed.blob,
          compressed.extension,
          editCategory
        );
        newPath = uploaded.path;
        newUrl = uploaded.publicUrl;
        uploadedNewPath = uploaded.path;
      }

      const { error: updateError } = await supabase
        .from('gallery_items')
        .update({
          title: editTitle.trim() || null,
          description: editDescription.trim() || null,
          category: editCategory,
          is_featured: editFeatured,
          is_visible: editVisible,
          image_path: newPath,
          image_url: newUrl,
        })
        .eq('id', editingItem.id);

      if (updateError) {
        if (uploadedNewPath) {
          await removeFromGalleryStorage(uploadedNewPath).catch(() => {});
        }
        throw updateError;
      }

      if (uploadedNewPath && editingItem.image_path) {
        await removeFromGalleryStorage(editingItem.image_path).catch(() => {});
      }

      setEditingItem(null);
      await loadAdminData();
      showToast('success', 'Modifiche salvate con successo');
    } catch {
      showToast('error', 'Errore durante il salvataggio delle modifiche');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleVisible = async (item: GalleryItem) => {
    if (!supabase) return;
    const nextVisible = !item.is_visible;

    setItems((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, is_visible: nextVisible } : row
      )
    );

    const { error } = await supabase
      .from('gallery_items')
      .update({ is_visible: nextVisible })
      .eq('id', item.id);

    if (error) {
      showToast('error', 'Errore durante l’aggiornamento della visibilità');
      await loadAdminData();
    } else {
      showToast(
        'success',
        nextVisible ? 'Foto resa visibile nella galleria' : 'Foto nascosta dalla galleria'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!supabase || !deletingItem) return;
    setDeleting(true);

    try {
      const { error: deleteError } = await supabase
        .from('gallery_items')
        .delete()
        .eq('id', deletingItem.id);

      if (deleteError) throw deleteError;

      if (deletingItem.image_path) {
        await removeFromGalleryStorage(deletingItem.image_path).catch(() => {});
      }

      setItems((prev) => prev.filter((item) => item.id !== deletingItem.id));
      setDeletingItem(null);
      showToast('success', 'Foto eliminata definitivamente');
    } catch {
      showToast('error', 'Errore durante l’eliminazione della foto');
    } finally {
      setDeleting(false);
    }
  };

  const persistOrder = async (reordered: GalleryItem[]) => {
    if (!supabase) return;
    const updated = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx,
    }));
    setItems(updated);

    try {
      await Promise.all(
        updated.map((item) =>
          supabase!
            .from('gallery_items')
            .update({ sort_order: item.sort_order })
            .eq('id', item.id)
        )
      );
      showToast('success', 'Ordine galleria aggiornato');
    } catch {
      showToast('error', 'Errore durante il salvataggio dell’ordine');
      await loadAdminData();
    }
  };

  const moveItem = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    await persistOrder(copy);
  };

  const handleDropOnCard = async (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }
    const fromIndex = items.findIndex((i) => i.id === draggedId);
    const toIndex = items.findIndex((i) => i.id === targetId);
    setDraggedId(null);
    if (fromIndex === -1 || toIndex === -1) return;

    const copy = [...items];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    await persistOrder(copy);
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();

    if (
      settings.instagram_url.trim() &&
      !sanitizeExternalUrl(settings.instagram_url)
    ) {
      showToast('error', 'Il link Instagram deve iniziare con http:// o https://');
      return;
    }
    if (
      settings.facebook_url.trim() &&
      !sanitizeExternalUrl(settings.facebook_url)
    ) {
      showToast('error', 'Il link Facebook deve iniziare con http:// o https://');
      return;
    }

    setSavingSettings(true);
    try {
      await saveSiteSettings(settings);
      showToast('success', 'Impostazioni salvate con successo');
    } catch {
      showToast('error', 'Errore durante il salvataggio delle impostazioni');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-[#E10600]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-2xl ${
            toast.type === 'success'
              ? 'border-[#25D366]/50 bg-[#141414] text-white'
              : 'border-[#E10600]/60 bg-[#141414] text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#25D366]" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-[#E10600]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <img
              src={BRAND_LOGO_SRC}
              alt="PG Custom Lab"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden text-xs font-semibold tracking-[0.2em] text-[#B3B3B3] uppercase sm:inline">
              Gestione Vetrina
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/15 bg-[#141414] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-white/40"
            >
              <span>Vedi sito</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#E10600]/40 bg-[#141414] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#E10600]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Esci</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-2 border-t border-white/5 px-4 py-2 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('galleria')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
              activeTab === 'galleria'
                ? 'bg-[#E10600] text-white'
                : 'text-[#B3B3B3] hover:bg-[#141414] hover:text-white'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>Galleria ({items.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('impostazioni')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
              activeTab === 'impostazioni'
                ? 'bg-[#E10600] text-white'
                : 'text-[#B3B3B3] hover:bg-[#141414] hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Impostazioni sito</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'galleria' ? (
          <div className="space-y-10">
            {/* Upload Section */}
            <section className="rounded-xl border border-white/10 bg-[#141414] p-5 sm:p-7">
              <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                Aggiungi foto
              </h1>
              <p className="mt-1 text-sm text-[#B3B3B3]">
                Carica una o più immagini (JPG, PNG, WebP · max 10 MB). Verranno compresse automaticamente prima del salvataggio.
              </p>

              <form onSubmit={handleUploadSubmit} className="mt-6 space-y-5">
                {/* Drag & Drop Picker */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(true);
                  }}
                  onDragLeave={() => setIsDraggingFiles(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(false);
                    handleAddFiles(e.dataTransfer.files);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
                    isDraggingFiles
                      ? 'border-[#E10600] bg-[#E10600]/10'
                      : 'border-white/15 bg-[#0A0A0A] hover:border-[#E10600]/70'
                  }`}
                >
                  <Upload className="h-8 w-8 text-[#E10600]" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Tocca per scegliere le foto o trascinale qui
                  </p>
                  <p className="mt-1 text-xs text-[#B3B3B3]">
                    Supporta caricamento multiplo e fotocamera su mobile
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={(e) => handleAddFiles(e.target.files)}
                    className="hidden"
                  />
                </div>

                {selectedFiles.length > 0 && (
                  <div className="space-y-2 rounded-lg border border-white/10 bg-[#0A0A0A] p-4">
                    <p className="text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase">
                      File selezionati ({selectedFiles.length})
                    </p>
                    <ul className="divide-y divide-white/5">
                      {selectedFiles.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between gap-3 py-2 text-sm"
                        >
                          <span className="truncate text-white">{file.name}</span>
                          <div className="flex shrink-0 items-center gap-3">
                            <span className="text-xs tabular-nums text-[#B3B3B3]">
                              {(file.size / (1024 * 1024)).toFixed(2)} MB
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedFiles((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label={`Rimuovi ${file.name}`}
                              className="text-white/50 hover:text-[#E10600]"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="upload-category"
                      className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                    >
                      Categoria *
                    </label>
                    <select
                      id="upload-category"
                      required
                      value={uploadCategory}
                      onChange={(e) =>
                        setUploadCategory(e.target.value as ServiceCategory)
                      }
                      className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="upload-title"
                      className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                    >
                      Titolo (opzionale)
                    </label>
                    <input
                      id="upload-title"
                      type="text"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      placeholder="Es. Wrap Satin Black su Porsche 911"
                      className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="upload-description"
                    className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                  >
                    Descrizione (opzionale)
                  </label>
                  <textarea
                    id="upload-description"
                    rows={2}
                    value={uploadDescription}
                    onChange={(e) => setUploadDescription(e.target.value)}
                    placeholder="Dettagli sulla lavorazione o pellicola utilizzata..."
                    className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-white">
                    <input
                      type="checkbox"
                      checked={uploadFeatured}
                      onChange={(e) => setUploadFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#E10600]"
                    />
                    <span>In evidenza (mostra anche nell&apos;Hero)</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-white">
                    <input
                      type="checkbox"
                      checked={uploadVisible}
                      onChange={(e) => setUploadVisible(e.target.checked)}
                      className="h-4 w-4 accent-[#E10600]"
                    />
                    <span>Visibile sul sito pubblico</span>
                  </label>
                </div>

                {uploading && uploadProgress.total > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[#B3B3B3]">
                      <span>Compressione e caricamento in corso...</span>
                      <span className="tabular-nums">
                        {uploadProgress.current} / {uploadProgress.total}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A0A0A]">
                      <div
                        className="h-full bg-[#E10600] transition-all duration-200"
                        style={{
                          width: `${(uploadProgress.current / uploadProgress.total) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploading || selectedFiles.length === 0}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#E10600] px-6 py-3 text-sm font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF1A12] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploading ? 'Caricamento...' : 'Aggiungi foto alla galleria'}
                  </span>
                </button>
              </form>
            </section>

            {/* Existing Photos Management Grid */}
            <section>
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                    Foto in galleria
                  </h2>
                  <p className="mt-1 text-sm text-[#B3B3B3]">
                    Trascina le schede o usa le frecce per riordinare. Modifica, nascondi o elimina in qualsiasi momento.
                  </p>
                </div>
              </div>

              {loadingItems ? (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2].map((n) => (
                    <div
                      key={n}
                      className="h-72 animate-pulse rounded-xl border border-white/10 bg-[#141414]"
                    />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="mt-6 rounded-xl border border-white/10 bg-[#141414] p-12 text-center">
                  <p className="text-base font-medium text-white">
                    Nessuna foto caricata finora.
                  </p>
                  <p className="mt-1 text-sm text-[#B3B3B3]">
                    Usa il modulo qui sopra per caricare i primi lavori.
                  </p>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item, idx) => (
                    <article
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedId(item.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => void handleDropOnCard(item.id)}
                      className={`flex flex-col overflow-hidden rounded-xl border bg-[#141414] transition-colors ${
                        draggedId === item.id
                          ? 'border-[#E10600] opacity-70'
                          : 'border-white/10'
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-[#0A0A0A]">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title || CATEGORY_LABELS[item.category]}
                            referrerPolicy="no-referrer"
                            className={`h-full w-full object-cover ${
                              item.is_visible ? '' : 'opacity-45 grayscale'
                            }`}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-white/30">
                            <ImageOff className="h-8 w-8" />
                          </div>
                        )}

                        <div
                          className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded bg-black/75 px-2 py-1 text-xs text-white/80"
                          title="Trascina per riordinare"
                        >
                          <GripVertical className="h-3.5 w-3.5" />
                          <span className="tabular-nums">#{idx + 1}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs uppercase">
                            <span className="font-semibold text-[#E10600]">
                              {CATEGORY_LABELS[item.category]}
                            </span>
                            <span aria-hidden="true" className="text-white/30">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#B3B3B3]">
                              {item.is_visible ? (
                                <>
                                  <Eye className="h-3.5 w-3.5 text-[#25D366]" />
                                  <span>Visibile</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5 text-white/50" />
                                  <span>Nascosta</span>
                                </>
                              )}
                            </span>
                            {item.is_featured && (
                              <>
                                <span aria-hidden="true" className="text-white/30">
                                  ·
                                </span>
                                <span className="inline-flex items-center gap-1 text-amber-400">
                                  <Star className="h-3.5 w-3.5" />
                                  <span>In evidenza</span>
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="font-display mt-2 truncate text-lg font-bold uppercase text-white">
                            {item.title?.trim() || 'Senza titolo'}
                          </h3>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#0A0A0A] px-3 text-xs font-semibold text-white hover:border-white/40"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Modifica</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleToggleVisible(item)}
                            aria-label={
                              item.is_visible ? 'Nascondi foto' : 'Mostra foto'
                            }
                            title={item.is_visible ? 'Nascondi' : 'Mostra'}
                            className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-white/15 bg-[#0A0A0A] px-3 text-xs text-white hover:border-white/40"
                          >
                            {item.is_visible ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void moveItem(idx, -1)}
                            aria-label="Sposta su"
                            className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-white/15 bg-[#0A0A0A] px-2.5 text-white hover:border-white/40 disabled:opacity-30"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => void moveItem(idx, 1)}
                            aria-label="Sposta giù"
                            className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-white/15 bg-[#0A0A0A] px-2.5 text-white hover:border-white/40 disabled:opacity-30"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            aria-label="Elimina foto"
                            className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[#E10600]/40 bg-[#0A0A0A] px-3 text-xs font-semibold text-[#E10600] hover:bg-[#E10600] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* Tab 2: Site Settings */
          <section className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-[#141414] p-5 sm:p-8">
            <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
              Impostazioni sito
            </h1>
            <p className="mt-1 text-sm text-[#B3B3B3]">
              Modifica i testi, il messaggio predefinito di WhatsApp e i recapiti mostrati sul sito pubblico. I campi vuoti non verranno mostrati.
            </p>

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="setting-whatsapp"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Messaggio predefinito WhatsApp
                </label>
                <input
                  id="setting-whatsapp"
                  type="text"
                  value={settings.whatsapp_default_message}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      whatsapp_default_message: e.target.value,
                    }))
                  }
                  className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-about"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Testo &quot;Chi siamo&quot;
                </label>
                <textarea
                  id="setting-about"
                  rows={4}
                  value={settings.about_text}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, about_text: e.target.value }))
                  }
                  className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="setting-address"
                    className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                  >
                    Indirizzo (opzionale)
                  </label>
                  <input
                    id="setting-address"
                    type="text"
                    value={settings.address}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, address: e.target.value }))
                    }
                    placeholder="Via esempio 10, Città"
                    className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-email"
                    className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                  >
                    Email (opzionale)
                  </label>
                  <input
                    id="setting-email"
                    type="email"
                    value={settings.email}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, email: e.target.value }))
                    }
                    placeholder="info@pgcustomlab.it"
                    className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="setting-hours"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Orari di apertura (opzionale)
                </label>
                <textarea
                  id="setting-hours"
                  rows={2}
                  value={settings.opening_hours}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, opening_hours: e.target.value }))
                  }
                  placeholder="Lun - Ven: 09:00 - 18:30"
                  className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="setting-instagram"
                    className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                  >
                    URL Instagram (opzionale)
                  </label>
                  <input
                    id="setting-instagram"
                    type="url"
                    value={settings.instagram_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        instagram_url: e.target.value,
                      }))
                    }
                    placeholder="https://instagram.com/pgcustomlab"
                    className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="setting-facebook"
                    className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                  >
                    URL Facebook (opzionale)
                  </label>
                  <input
                    id="setting-facebook"
                    type="url"
                    value={settings.facebook_url}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        facebook_url: e.target.value,
                      }))
                    }
                    placeholder="https://facebook.com/pgcustomlab"
                    className="mt-2 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white placeholder-white/30 focus:border-[#E10600] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#E10600] px-6 py-3 text-sm font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#FF1A12] disabled:opacity-60"
              >
                {savingSettings ? 'Salvataggio...' : 'Salva'}
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Edit Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modifica foto"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/15 bg-[#141414] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Modifica foto
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                aria-label="Annulla"
                className="rounded-md p-2 text-[#B3B3B3] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="edit-category"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Categoria *
                </label>
                <select
                  id="edit-category"
                  required
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as ServiceCategory)
                  }
                  className="mt-1.5 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-title"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Titolo (opzionale)
                </label>
                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-desc"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Descrizione (opzionale)
                </label>
                <textarea
                  id="edit-desc"
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1.5 block w-full rounded-lg border border-white/15 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#E10600] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-file"
                  className="block text-xs font-semibold tracking-wider text-[#B3B3B3] uppercase"
                >
                  Sostituisci immagine (opzionale)
                </label>
                <input
                  id="edit-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    if (file) {
                      const err = validateImageFile(file);
                      if (err) {
                        showToast('error', err);
                        e.target.value = '';
                        return;
                      }
                    }
                    setEditReplacementFile(file);
                  }}
                  className="mt-1.5 block w-full text-xs text-[#B3B3B3] file:mr-3 file:rounded-md file:border-0 file:bg-[#0A0A0A] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#E10600]"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={editFeatured}
                    onChange={(e) => setEditFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#E10600]"
                  />
                  <span>In evidenza</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={editVisible}
                    onChange={(e) => setEditVisible(e.target.checked)}
                    className="h-4 w-4 accent-[#E10600]"
                  />
                  <span>Visibile</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="min-h-[42px] rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2 text-sm font-semibold text-white hover:border-white/40"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="min-h-[42px] rounded-lg bg-[#E10600] px-5 py-2 text-sm font-bold text-white hover:bg-[#FF1A12] disabled:opacity-60"
                >
                  {savingEdit ? 'Salvataggio...' : 'Salva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Conferma eliminazione"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-white/15 bg-[#141414] p-6">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Elimina foto
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#B3B3B3]">
              Sei sicuro di voler eliminare definitivamente{' '}
              <strong className="text-white">
                {deletingItem.title?.trim() || CATEGORY_LABELS[deletingItem.category]}
              </strong>
              ? Il file verrà rimosso anche dallo Storage.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                disabled={deleting}
                className="min-h-[42px] rounded-lg border border-white/15 bg-[#0A0A0A] px-4 py-2 text-sm font-semibold text-white hover:border-white/40"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="min-h-[42px] rounded-lg bg-[#E10600] px-5 py-2 text-sm font-bold text-white hover:bg-[#FF1A12] disabled:opacity-60"
              >
                {deleting ? 'Eliminazione...' : 'Elimina'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
