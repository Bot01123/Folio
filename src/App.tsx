import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as pdfjsLib from 'pdfjs-dist';
import type {
  ActionPipeline,
  ActiveTool,
  AppPreferences,
  DefaultHandlerStatus,
  FormField,
  LeftSidebarTab,
  PageViewMode,
  PdfAnnotation,
  PdfTabDocument,
  RecentDocEntry,
  RightPanelSection,
  SavedSignature,
  SearchResult,
  ToolCatalogItem,
  UserProfile,
  WorkspaceView,
} from './types/pdf';
import {
  createBlankPdf,
  createDefaultTabDocument,
  deletePdfPages,
  duplicatePdfPage,
  exportDocumentAsText,
  exportModifiedPdf,
  extractPdfPages,
  insertBlankPdfPage,
  mergePdfSources,
  parsePdfDetails,
  rasterizePdf,
  reorderPdfPages,
  rotatePdfPages,
} from './utils/pdfEngine';
import {
  clampZoom,
  createHistoryState,
  normalizeForSearch,
  pushHistory,
  redoHistory,
  reorderArray,
  undoHistory,
} from './utils/pdfMath';
import {
  downloadBlob,
  downloadBytes,
  loadActionPipelines,
  loadAppPrefs,
  loadRecentDocs,
  loadSavedSignatures,
  loadTheme,
  loadUserProfile,
  saveAppPrefs,
  saveRecentDocs,
  saveSignatures,
  saveTheme,
  saveUserProfile,
} from './utils/storage';
import { registerPdfLaunchConsumer } from './utils/desktopIntegration';
import { TEMPLATE_DOC_LIST, generateTemplatePdfBytes } from './utils/samplePdfs';
import { reorderTabsById } from './utils/pdfFonts';
import { encryptPdfBytes } from './utils/pdfSecurity';
import { clearSessionTabs, loadSessionTabs, saveSessionTabs } from './utils/sessionStore';
import { TopChrome } from './components/TopChrome';
import { ToolRibbon } from './components/ToolRibbon';
import { LeftSidebar } from './components/LeftSidebar';
import { PdfViewport } from './components/PdfViewport';
import { RightToolPanel } from './components/RightToolPanel';
import { HomeView } from './components/HomeView';
import { AllToolsView } from './components/AllToolsView';
import { OrganizeView } from './components/OrganizeView';
import { CombineView } from './components/CombineView';
import { CompareView } from './components/CompareView';
import { SignatureModal } from './components/modals/SignatureModal';
import { CreatePdfModal } from './components/modals/CreatePdfModal';
import { CommandPalette } from './components/modals/CommandPalette';
import { ExportModal } from './components/modals/ExportModal';
import { ShortcutsModal } from './components/modals/ShortcutsModal';
import { PasswordModal } from './components/modals/PasswordModal';
import { ProfileModal } from './components/modals/ProfileModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { DefaultHandlerModal } from './components/modals/DefaultHandlerModal';
import { I18nProvider, useI18n } from './i18n';
import { useExtraI18n } from './i18n/extra';
import { usePanelI18n } from './i18n/panel';

type HistoryMap = Record<string, ReturnType<typeof createHistoryState>>;

export default function App() {
  const [appPrefs, setAppPrefs] = useState<AppPreferences>(() => loadAppPrefs());

  const updateAppPrefs = useCallback((patch: Partial<AppPreferences>) => {
    setAppPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveAppPrefs(next);
      return next;
    });
  }, []);

  return (
    <I18nProvider
      lang={appPrefs.language}
      setLang={(language) => updateAppPrefs({ language })}
    >
      <AppShell appPrefs={appPrefs} updateAppPrefs={updateAppPrefs} />
    </I18nProvider>
  );
}

function AppShell({
  appPrefs,
  updateAppPrefs,
}: {
  appPrefs: AppPreferences;
  updateAppPrefs: (patch: Partial<AppPreferences>) => void;
}) {
  const { lang, bcp47, t } = useI18n();
  const { te } = useExtraI18n();
  const { tp } = usePanelI18n();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('home');
  const [tabs, setTabs] = useState<PdfTabDocument[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [pdfJsDocs, setPdfJsDocs] = useState<Record<string, pdfjsLib.PDFDocumentProxy>>({});

  const [leftOpen, setLeftOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<LeftSidebarTab>('thumbnails');
  const [rightSection, setRightSection] = useState<RightPanelSection>('properties');
  const [activeTool, setActiveTool] = useState<ActiveTool>('select');
  const [toolColor, setToolColor] = useState('#C8282B');
  const [toolStrokeWidth, setToolStrokeWidth] = useState(2);
  const [toolFontSize, setToolFontSize] = useState(13);
  const [activeStampLabel, setActiveStampLabel] = useState('');
  const [measureUnit, setMeasureUnit] = useState<'mm' | 'cm' | 'in' | 'pt'>('mm');
  const [formMode, setFormMode] = useState<'edit' | 'fill'>('edit');

  const [zoom, setZoom] = useState(1.0);
  const [viewportWidth, setViewportWidth] = useState(900);
  const [viewMode, setViewMode] = useState<PageViewMode>('continuous');
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedAnnotId, setSelectedAnnotId] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearchIdx, setActiveSearchIdx] = useState(0);

  const [historyMap, setHistoryMap] = useState<HistoryMap>({});
  const [signatures, setSignatures] = useState<SavedSignature[]>(() => loadSavedSignatures());
  const [activeSignature, setActiveSignature] = useState<SavedSignature | null>(() => loadSavedSignatures()[0] || null);
  const [recents, setRecents] = useState<RecentDocEntry[]>(() => {
    const legacyFakeNames = new Set([
      'Q3_Strateji_Raporu.pdf',
      'Hizmet_Sozlesmesi_2026.pdf',
      'Basvuru_ve_Onay_Formu.pdf',
    ]);
    const loaded = loadRecentDocs();
    const cleaned = loaded.filter(
      (r) => !legacyFakeNames.has(r.name) && r.sampleId !== 'q3-report'
    );
    if (cleaned.length !== loaded.length) saveRecentDocs(cleaned);
    return cleaned;
  });
  const [actionPipelines] = useState<ActionPipeline[]>(() => loadActionPipelines());
  const [userProfile, setUserProfile] = useState<UserProfile>(() => loadUserProfile());
  const authorName = userProfile.fullName;

  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [defaultHandlerModalOpen, setDefaultHandlerModalOpen] = useState<boolean>(
    () => appPrefs.defaultPdfHandlerStatus === 'unset'
  );
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [passwordPrompt, setPasswordPrompt] = useState<{
    name: string;
    bytes: Uint8Array;
    error?: string;
  } | null>(null);

  const [toast, setToast] = useState<{ msg: string; kind: 'ok' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imageInsertRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const sessionHydratedRef = useRef(false);

  const showToast = useCallback((msg: string, kind: 'ok' | 'error' = 'ok') => {
    setToast({ msg, kind });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Sync Tailwind v4 dark class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  // Sync HTML lang attribute and document title with selected language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `Folio — ${t('appSubtitle')}`;
  }, [lang, t]);

  const activeDoc = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || null,
    [tabs, activeTabId]
  );

  const activePdfJs = activeTabId ? pdfJsDocs[activeTabId] || null : null;

  const pushRecent = useCallback((entry: RecentDocEntry) => {
    setRecents((prev) => {
      const next = [entry, ...prev.filter((r) => r.name !== entry.name)].slice(0, 12);
      saveRecentDocs(next);
      return next;
    });
  }, []);

  const openPdfBytes = useCallback(
    async (
      name: string,
      bytes: Uint8Array,
      opts?: { password?: string; sampleId?: string; switchToEditor?: boolean }
    ) => {
      try {
        const parsed = await parsePdfDetails(bytes, name, opts?.password);
        const id = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newTab = createDefaultTabDocument(id, name, bytes, parsed, opts?.password);
        setTabs((prev) => [...prev, newTab]);
        setPdfJsDocs((prev) => ({ ...prev, [id]: parsed.pdfDoc }));
        setHistoryMap((prev) => ({
          ...prev,
          [id]: createHistoryState({ annotations: [], formFields: [] }),
        }));
        setActiveTabId(id);
        setCurrentPage(0);
        setSelectedAnnotId(null);
        setSelectedFieldId(null);
        if (window.innerWidth < 768) {
          const ptW = parsed.pages[0]?.widthPt || 595.28;
          setZoom(clampZoom((window.innerWidth - 36) / ptW));
        }
        if (opts?.switchToEditor !== false) setWorkspaceView('editor');
        pushRecent({
          id,
          name,
          pageCount: parsed.pageCount,
          sizeBytes: bytes.byteLength,
          lastOpened: new Date().toISOString(),
          author: parsed.metadata.author || undefined,
          sampleId: opts?.sampleId,
        });
        setPasswordPrompt(null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/password/i.test(msg)) {
          setPasswordPrompt({
            name,
            bytes,
            error: opts?.password ? tp('toastOpenFail', { name, msg }) : undefined,
          });
          return;
        }
        showToast(tp('toastOpenFail', { name, msg }), 'error');
      }
    },
    [pushRecent, showToast, tp]
  );

  // Keep mobile default sidebar collapsed and collapse on narrow resize
  useEffect(() => {
    const syncNarrow = () => {
      if (window.innerWidth < 1024) {
        setLeftOpen(false);
        setRightSection('none');
      }
    };
    syncNarrow();
    window.addEventListener('resize', syncNarrow);
    return () => window.removeEventListener('resize', syncNarrow);
  }, []);

  // Register W3C File Handling API / desktop double-click PDF launch consumer
  useEffect(() => {
    return registerPdfLaunchConsumer(async (name, bytes) => {
      await openPdfBytes(name, bytes, { switchToEditor: true });
      showToast(tp('toastOpenedWith', { name }));
    });
  }, [openPdfBytes, showToast, tp]);

  // Restore open tabs & edits from IndexedDB on initial mount
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const snapshot = await loadSessionTabs();
        if (cancelled) return;
        if (snapshot && snapshot.tabs.length > 0) {
          const restoredTabs: PdfTabDocument[] = [];
          const restoredDocs: Record<string, pdfjsLib.PDFDocumentProxy> = {};
          const restoredHistory: HistoryMap = {};
          for (const saved of snapshot.tabs) {
            try {
              const parsed = await parsePdfDetails(saved.bytes, saved.name, saved.password);
              restoredTabs.push({
                ...saved,
                pageCount: parsed.pageCount,
                pages: saved.pages?.length === parsed.pageCount ? saved.pages : parsed.pages,
              });
              restoredDocs[saved.id] = parsed.pdfDoc;
              restoredHistory[saved.id] = createHistoryState({
                annotations: saved.annotations || [],
                formFields: saved.formFields || [],
              });
            } catch {
              // Skip unreadable saved tab
            }
          }
          if (!cancelled && restoredTabs.length > 0) {
            setTabs(restoredTabs);
            setPdfJsDocs(restoredDocs);
            setHistoryMap(restoredHistory);
            const activeExists =
              snapshot.activeTabId && restoredTabs.some((tb) => tb.id === snapshot.activeTabId);
            setActiveTabId(activeExists ? snapshot.activeTabId : restoredTabs[0].id);
            setCurrentPage(Math.max(0, snapshot.currentPage || 0));
            setWorkspaceView('editor');
            showToast(te('toastSessionRestored', { count: restoredTabs.length }));
          }
        }
      } finally {
        if (!cancelled) sessionHydratedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced IndexedDB auto-save whenever tabs/active tab/page changes
  useEffect(() => {
    if (!sessionHydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveSessionTabs(tabs, activeTabId, currentPage);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [tabs, activeTabId, currentPage]);

  const handleOpenTemplate = async (templateId: string) => {
    const desc = TEMPLATE_DOC_LIST.find((s) => s.id === templateId);
    if (!desc) return;
    const bytes = await generateTemplatePdfBytes(templateId, userProfile, lang);
    await openPdfBytes(desc.fileName, bytes, { sampleId: templateId, switchToEditor: true });
  };

  const handleQuickBlankPdf = async () => {
    const fileName = te('quickBlankFileName');
    const cleanTitle = fileName.replace(/\.pdf$/i, '');
    const bytes = await createBlankPdf({
      pageSize: 'A4',
      orientation: 'portrait',
      pageCount: 1,
      title: cleanTitle,
      author: userProfile.fullName || undefined,
    });
    await openPdfBytes(fileName, bytes, { switchToEditor: true });
    showToast(t('toastCreated', { name: fileName }));
  };

  const handleFilesSelected = useCallback(
    async (files: FileList) => {
      for (const file of Array.from(files)) {
        const buf = new Uint8Array(await file.arrayBuffer());
        if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
          await openPdfBytes(file.name, buf, { switchToEditor: true });
        } else if (file.type.startsWith('image/')) {
          const pdfBytes = await mergePdfSources([
            { name: file.name, bytes: buf, type: 'image' },
          ]);
          await openPdfBytes(`${file.name.replace(/\.[^.]+$/, '')}.pdf`, pdfBytes, {
            switchToEditor: true,
          });
        }
      }
    },
    [openPdfBytes]
  );

  // Replace bytes for active document (after rotate, delete, reorder, redact, sanitize, flatten)
  const reloadActiveDocBytes = useCallback(
    async (newBytes: Uint8Array, opts?: { keepAnnotations?: boolean; keepForms?: boolean; toast?: string }) => {
      if (!activeDoc) return;
      const parsed = await parsePdfDetails(newBytes, activeDoc.name, activeDoc.password);
      setPdfJsDocs((prev) => ({ ...prev, [activeDoc.id]: parsed.pdfDoc }));
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeDoc.id
            ? {
                ...t,
                bytes: newBytes,
                pageCount: parsed.pageCount,
                pages: parsed.pages,
                metadata: parsed.metadata,
                annotations: opts?.keepAnnotations === false ? [] : t.annotations,
                formFields: opts?.keepForms === false ? [] : t.formFields,
                isModified: true,
                lastModified: new Date().toISOString(),
              }
            : t
        )
      );
      setCurrentPage((p) => Math.min(p, Math.max(0, parsed.pageCount - 1)));
      if (opts?.toast) showToast(opts.toast);
    },
    [activeDoc, showToast]
  );

  const updateActiveDoc = useCallback(
    (patch: Partial<PdfTabDocument>) => {
      if (!activeTabId) return;
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTabId
            ? { ...t, ...patch, isModified: true, lastModified: new Date().toISOString() }
            : t
        )
      );
    },
    [activeTabId]
  );

  const commitHistory = useCallback(
    (nextAnnotations: PdfAnnotation[], nextFields: FormField[]) => {
      if (!activeTabId) return;
      setHistoryMap((prev) => {
        const cur = prev[activeTabId] || createHistoryState({ annotations: [], formFields: [] });
        return {
          ...prev,
          [activeTabId]: pushHistory(cur, { annotations: nextAnnotations, formFields: nextFields }),
        };
      });
      updateActiveDoc({ annotations: nextAnnotations, formFields: nextFields });
    },
    [activeTabId, updateActiveDoc]
  );

  const activeHistory = activeTabId ? historyMap[activeTabId] : undefined;
  const canUndo = Boolean(activeHistory && activeHistory.past.length > 0);
  const canRedo = Boolean(activeHistory && activeHistory.future.length > 0);

  const handleUndo = useCallback(() => {
    if (!activeTabId || !activeHistory || activeHistory.past.length === 0) return;
    const next = undoHistory(activeHistory);
    setHistoryMap((prev) => ({ ...prev, [activeTabId]: next }));
    updateActiveDoc({
      annotations: next.present.annotations,
      formFields: next.present.formFields,
    });
  }, [activeTabId, activeHistory, updateActiveDoc]);

  const handleRedo = useCallback(() => {
    if (!activeTabId || !activeHistory || activeHistory.future.length === 0) return;
    const next = redoHistory(activeHistory);
    setHistoryMap((prev) => ({ ...prev, [activeTabId]: next }));
    updateActiveDoc({
      annotations: next.present.annotations,
      formFields: next.present.formFields,
    });
  }, [activeTabId, activeHistory, updateActiveDoc]);

  // Search results computed live across extracted text
  const searchResults = useMemo<SearchResult[]>(() => {
    if (!activeDoc || !searchQuery.trim()) return [];
    const q = normalizeForSearch(searchQuery.trim());
    const results: SearchResult[] = [];
    for (const page of activeDoc.pages) {
      const norm = normalizeForSearch(page.text);
      let start = 0;
      let idx = norm.indexOf(q, start);
      let count = 0;
      while (idx !== -1 && count < 30) {
        results.push({
          pageIndex: page.index,
          matchIndex: count,
          snippet: page.text.slice(Math.max(0, idx - 20), idx + q.length + 30),
          query: searchQuery,
        });
        count++;
        start = idx + q.length;
        idx = norm.indexOf(q, start);
      }
    }
    return results;
  }, [activeDoc, searchQuery]);

  useEffect(() => {
    setActiveSearchIdx(0);
    if (searchResults[0]) setCurrentPage(searchResults[0].pageIndex);
  }, [searchResults.length, searchQuery]);

  const handleStepSearch = (delta: number) => {
    if (searchResults.length === 0) return;
    const nextIdx = (activeSearchIdx + delta + searchResults.length) % searchResults.length;
    setActiveSearchIdx(nextIdx);
    setCurrentPage(searchResults[nextIdx].pageIndex);
  };

  // Global macOS / Windows keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
        return;
      }
      if (mod && e.key === ',') {
        e.preventDefault();
        setSettingsModalOpen((o) => !o);
        return;
      }
      if (mod && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        fileInputRef.current?.click();
        return;
      }
      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (activeDoc) setExportModalOpen(true);
        return;
      }
      if (mod && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (activeDoc) {
          setWorkspaceView('editor');
          setSearchOpen(true);
        }
        return;
      }
      if (mod && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        window.print();
        return;
      }
      if (mod && e.key.toLowerCase() === 'z' && !inInput) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (mod && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        setZoom((z) => clampZoom(z + 0.15));
        return;
      }
      if (mod && e.key === '-') {
        e.preventDefault();
        setZoom((z) => clampZoom(z - 0.15));
        return;
      }
      if (mod && e.key === '0') {
        e.preventDefault();
        setZoom(1);
        return;
      }

      if (inInput) return;

      if (e.key === '?') {
        setShortcutsOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setShortcutsOpen(false);
        setSettingsModalOpen(false);
        setActiveTool('select');
      } else if (workspaceView === 'editor') {
        const k = e.key.toLowerCase();
        if (k === 'v') setActiveTool('select');
        else if (k === 'h') setActiveTool('hand');
        else if (k === 't') setActiveTool('text');
        else if (k === 'm') setActiveTool('highlight');
        else if (k === 'n') setActiveTool('note');
        else if (k === 'd') setActiveTool('draw');
        else if (k === 'r') {
          setActiveTool('redact');
          setRightSection('redact');
        } else if (e.key === 'ArrowRight' && activeDoc) {
          setCurrentPage((p) => Math.min(activeDoc.pageCount - 1, p + 1));
        } else if (e.key === 'ArrowLeft') {
          setCurrentPage((p) => Math.max(0, p - 1));
        } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedAnnotId && activeDoc) {
          const next = activeDoc.annotations.filter((a) => a.id !== selectedAnnotId);
          commitHistory(next, activeDoc.formFields);
          setSelectedAnnotId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDoc, workspaceView, handleUndo, handleRedo, selectedAnnotId, commitHistory]);

  const handleLaunchTool = (item: ToolCatalogItem) => {
    if (item.actionType === 'view') {
      setWorkspaceView(item.target as WorkspaceView);
    } else if (item.actionType === 'modal') {
      if (item.target === 'create') setCreateModalOpen(true);
      else if (item.target === 'signature') setSigModalOpen(true);
      else if (item.target === 'export') setExportModalOpen(true);
    } else if (item.actionType === 'panel') {
      if (!activeDoc) {
        showToast(tp('toastNeedPdf'), 'error');
        return;
      }
      setWorkspaceView('editor');
      setRightSection(item.target as RightPanelSection);
    } else if (item.actionType === 'tool') {
      if (!activeDoc) {
        showToast(tp('toastNeedPdf'), 'error');
        return;
      }
      setWorkspaceView('editor');
      setActiveTool(item.target as ActiveTool);
      if (rightSection === 'none') setRightSection('properties');
    }
  };

  const handleInsertImage = (file: File) => {
    if (!activeDoc) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      const id = `img-${Date.now()}`;
      const annot: PdfAnnotation = {
        id,
        pageIndex: currentPage,
        kind: 'image',
        x: 0.25,
        y: 0.25,
        width: 0.3,
        height: 0.2,
        color: '#14161A',
        imageDataUrl: url,
        author: authorName,
        createdAt: new Date().toISOString(),
      };
      commitHistory([...activeDoc.annotations, annot], activeDoc.formFields);
      setSelectedAnnotId(id);
      setActiveTool('select');
      showToast(tp('toastImageAdded'));
    };
    reader.readAsDataURL(file);
  };

  const selectedAnnot =
    activeDoc?.annotations.find((a) => a.id === selectedAnnotId) || null;
  const selectedField =
    activeDoc?.formFields.find((f) => f.id === selectedFieldId) || null;

  return (
    <div
      className="h-screen w-full flex flex-col overflow-hidden bg-[#F3F4F6] dark:bg-[#0F1115]"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        if (workspaceView === 'editor' && e.dataTransfer.files?.length) {
          e.preventDefault();
          handleFilesSelected(e.dataTransfer.files);
        }
      }}
    >
      {/* Hidden global file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="application/pdf,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) handleFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={imageInsertRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleInsertImage(f);
          e.target.value = '';
        }}
      />

      <TopChrome
        workspaceView={workspaceView}
        onChangeView={setWorkspaceView}
        tabs={tabs}
        activeTabId={activeTabId}
        onSelectTab={(id) => {
          setActiveTabId(id);
          setCurrentPage(0);
          setSelectedAnnotId(null);
          setSelectedFieldId(null);
        }}
        onCloseTab={(id) => {
          setTabs((prev) => {
            const next = prev.filter((t) => t.id !== id);
            if (activeTabId === id) {
              setActiveTabId(next[next.length - 1]?.id || null);
              if (next.length === 0) setWorkspaceView('home');
            }
            return next;
          });
        }}
        onReorderTabs={(fromId, toId) => setTabs((prev) => reorderTabsById(prev, fromId, toId))}
        onOpenFileClick={() => fileInputRef.current?.click()}
        onOpenCreateModal={() => setCreateModalOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onOpenExportModal={() => setExportModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        userLabel={userProfile.fullName}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      {workspaceView === 'home' && (
        <HomeView
          userProfile={userProfile}
          onOpenProfile={() => setProfileModalOpen(true)}
          recents={recents}
          onOpenFileClick={() => fileInputRef.current?.click()}
          onOpenTemplate={handleOpenTemplate}
          onOpenCreateModal={() => setCreateModalOpen(true)}
          onQuickBlankPdf={() => void handleQuickBlankPdf()}
          onNavigateView={setWorkspaceView}
          onOpenFillSign={() => {
            if (activeDoc) {
              setWorkspaceView('editor');
              setRightSection('fill-sign');
            } else {
              handleOpenTemplate('application-form').then(() => setRightSection('fill-sign'));
            }
          }}
          onFileDropped={handleFilesSelected}
        />
      )}

      {workspaceView === 'tools' && <AllToolsView onLaunchTool={handleLaunchTool} />}

      {workspaceView === 'combine' && (
        <CombineView
          openTabs={tabs}
          onMergedOpen={async (name, bytes) => {
            await openPdfBytes(name, bytes, { switchToEditor: true });
            showToast(tp('toastMerged', { name }));
          }}
          onMergedDownload={(name, bytes) => {
            downloadBytes(bytes, name);
            showToast(name);
          }}
        />
      )}

      {workspaceView === 'compare' && <CompareView openTabs={tabs} />}

      {workspaceView === 'organize' && (
        <OrganizeView
          doc={activeDoc}
          pdfJsDoc={activePdfJs}
          onOpenFileClick={() => fileInputRef.current?.click()}
          onOpenPageInEditor={(idx) => {
            setCurrentPage(idx);
            setWorkspaceView('editor');
          }}
          onRotatePages={async (indices, delta) => {
            if (!activeDoc) return;
            const bytes = await rotatePdfPages(activeDoc.bytes, indices, delta);
            await reloadActiveDocBytes(bytes, { toast: tp('toastPagesRotated') });
          }}
          onDeletePages={async (indices) => {
            if (!activeDoc) return;
            try {
              const bytes = await deletePdfPages(activeDoc.bytes, indices);
              await reloadActiveDocBytes(bytes, {
                toast: tp('toastPageDeleted', { n: indices.length }),
              });
            } catch (e) {
              showToast(e instanceof Error ? e.message : tp('toastDeleteFail'), 'error');
            }
          }}
          onDuplicatePage={async (pageIndex) => {
            if (!activeDoc) return;
            const bytes = await duplicatePdfPage(activeDoc.bytes, pageIndex);
            await reloadActiveDocBytes(bytes, { toast: tp('toastPageDup', { n: pageIndex + 1 }) });
          }}
          onReorderPage={async (from, to) => {
            if (!activeDoc) return;
            const order = reorderArray(
              Array.from({ length: activeDoc.pageCount }, (_, i) => i),
              from,
              to
            );
            const bytes = await reorderPdfPages(activeDoc.bytes, order);
            await reloadActiveDocBytes(bytes, { toast: tp('toastPageOrder') });
          }}
          onReversePages={async () => {
            if (!activeDoc) return;
            const order = Array.from(
              { length: activeDoc.pageCount },
              (_, i) => activeDoc.pageCount - 1 - i
            );
            const bytes = await reorderPdfPages(activeDoc.bytes, order);
            await reloadActiveDocBytes(bytes, { toast: tp('toastPageOrder') });
          }}
          onInsertBlankPage={async (afterIndex) => {
            if (!activeDoc) return;
            const bytes = await insertBlankPdfPage(activeDoc.bytes, afterIndex);
            await reloadActiveDocBytes(bytes, { toast: tp('toastBlankInserted') });
          }}
          onInsertFromPdf={async (file) => {
            if (!activeDoc) return;
            const other = new Uint8Array(await file.arrayBuffer());
            const merged = await mergePdfSources([
              { name: activeDoc.name, bytes: activeDoc.bytes, type: 'pdf' },
              { name: file.name, bytes: other, type: 'pdf' },
            ]);
            await reloadActiveDocBytes(merged, { toast: tp('toastMerged', { name: file.name }) });
          }}
          onExtractRange={async (indices) => {
            if (!activeDoc) return;
            const extracted = await extractPdfPages(activeDoc.bytes, indices);
            downloadBytes(
              extracted,
              `${activeDoc.name.replace(/\.pdf$/i, '')}_extract.pdf`
            );
            showToast(tp('toastSplitDone', { n: indices.length }));
          }}
          onSplitEveryN={async (n) => {
            if (!activeDoc) return;
            let part = 1;
            for (let i = 0; i < activeDoc.pageCount; i += n) {
              const idxs = Array.from(
                { length: Math.min(n, activeDoc.pageCount - i) },
                (_, k) => i + k
              );
              const bytes = await extractPdfPages(activeDoc.bytes, idxs);
              downloadBytes(
                bytes,
                `${activeDoc.name.replace(/\.pdf$/i, '')}_part_${part}.pdf`
              );
              part++;
            }
            showToast(tp('toastSplitDone', { n: part - 1 }));
          }}
        />
      )}

      {workspaceView === 'editor' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {activeDoc ? (
            <>
              <ToolRibbon
                activeTool={activeTool}
                onSelectTool={(t) => {
                  setActiveTool(t);
                  if (t === 'stamp' && rightSection === 'none') setRightSection('properties');
                }}
                activePanel={rightSection}
                onTogglePanel={(p) => setRightSection((cur) => (cur === p && p !== 'none' ? 'none' : p))}
                leftOpen={leftOpen}
                onToggleLeft={() => setLeftOpen((o) => !o)}
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={handleUndo}
                onRedo={handleRedo}
                searchOpen={searchOpen}
                onToggleSearch={() => setSearchOpen((o) => !o)}
                onPrint={() => window.print()}
                onTriggerImageUpload={() => imageInsertRef.current?.click()}
              />

              <div className="flex-1 flex min-h-0 overflow-hidden">
                {leftOpen && (
                  <LeftSidebar
                    doc={activeDoc}
                    pdfJsDoc={activePdfJs}
                    activeTab={leftTab}
                    onChangeTab={setLeftTab}
                    currentPage={currentPage}
                    onJumpPage={setCurrentPage}
                    onRotatePage={async (idx, delta) => {
                      const bytes = await rotatePdfPages(activeDoc.bytes, [idx], delta);
                      await reloadActiveDocBytes(bytes, { toast: tp('toastPageRotated', { n: idx + 1 }) });
                    }}
                    onDeletePage={async (idx) => {
                      try {
                        const bytes = await deletePdfPages(activeDoc.bytes, [idx]);
                        await reloadActiveDocBytes(bytes, { toast: tp('toastPageDeleted', { n: idx + 1 }) });
                      } catch (e) {
                        showToast(e instanceof Error ? e.message : tp('toastDeleteFail'), 'error');
                      }
                    }}
                    onAddBookmark={(title, pageIndex) => {
                      updateActiveDoc({
                        bookmarks: [
                          ...activeDoc.bookmarks,
                          { id: `bm-${Date.now()}`, title, pageIndex, source: 'user' },
                        ],
                      });
                      showToast(title);
                    }}
                    onDeleteBookmark={(id) =>
                      updateActiveDoc({
                        bookmarks: activeDoc.bookmarks.filter((b) => b.id !== id),
                      })
                    }
                    onDeleteAnnotation={(id) =>
                      commitHistory(
                        activeDoc.annotations.filter((a) => a.id !== id),
                        activeDoc.formFields
                      )
                    }
                    onToggleResolveAnnotation={(id) =>
                      commitHistory(
                        activeDoc.annotations.map((a) =>
                          a.id === id ? { ...a, resolved: !a.resolved } : a
                        ),
                        activeDoc.formFields
                      )
                    }
                    onAddAttachment={(file) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        updateActiveDoc({
                          attachments: [
                            ...activeDoc.attachments,
                            {
                              id: `att-${Date.now()}`,
                              name: file.name,
                              size: file.size,
                              type: file.type,
                              dataUrl: String(reader.result || ''),
                              addedAt: new Date().toISOString(),
                            },
                          ],
                        });
                        showToast(file.name);
                      };
                      reader.readAsDataURL(file);
                    }}
                    onRemoveAttachment={(id) =>
                      updateActiveDoc({
                        attachments: activeDoc.attachments.filter((a) => a.id !== id),
                      })
                    }
                    onClose={() => setLeftOpen(false)}
                  />
                )}

                <PdfViewport
                  doc={activeDoc}
                  pdfJsDoc={activePdfJs}
                  activeTool={activeTool}
                  toolColor={toolColor}
                  toolStrokeWidth={toolStrokeWidth}
                  toolFontSize={toolFontSize}
                  activeStampLabel={activeStampLabel}
                  activeSignature={activeSignature}
                  formMode={formMode}
                  zoom={zoom}
                  viewMode={viewMode}
                  currentPage={currentPage}
                  selectedAnnotId={selectedAnnotId}
                  selectedFieldId={selectedFieldId}
                  onSelectAnnot={setSelectedAnnotId}
                  onSelectField={setSelectedFieldId}
                  onVisiblePageChange={setCurrentPage}
                  onAddAnnotation={(annot) => {
                    commitHistory([...activeDoc.annotations, annot], activeDoc.formFields);
                  }}
                  onUpdateAnnotation={(id, patch) => {
                    updateActiveDoc({
                      annotations: activeDoc.annotations.map((a) =>
                        a.id === id ? { ...a, ...patch } : a
                      ),
                    });
                  }}
                  onDeleteAnnotation={(id) => {
                    commitHistory(
                      activeDoc.annotations.filter((a) => a.id !== id),
                      activeDoc.formFields
                    );
                    if (selectedAnnotId === id) setSelectedAnnotId(null);
                  }}
                  onAddFormField={(field) => {
                    commitHistory(activeDoc.annotations, [...activeDoc.formFields, field]);
                  }}
                  onUpdateFormField={(id, patch) => {
                    updateActiveDoc({
                      formFields: activeDoc.formFields.map((f) =>
                        f.id === id ? { ...f, ...patch } : f
                      ),
                    });
                  }}
                  onDeleteFormField={(id) => {
                    commitHistory(
                      activeDoc.annotations,
                      activeDoc.formFields.filter((f) => f.id !== id)
                    );
                    if (selectedFieldId === id) setSelectedFieldId(null);
                  }}
                  onJumpPage={(idx) => setCurrentPage(Math.min(Math.max(0, idx), activeDoc.pageCount - 1))}
                  authorName={authorName}
                  searchOpen={searchOpen}
                  searchQuery={searchQuery}
                  searchResults={searchResults}
                  activeSearchIdx={activeSearchIdx}
                  onSearchQueryChange={setSearchQuery}
                  onStepSearch={handleStepSearch}
                  onCloseSearch={() => setSearchOpen(false)}
                  measureUnit={measureUnit}
                  onViewportWidthMeasured={setViewportWidth}
                  onZoomChange={(z) => setZoom(clampZoom(z))}
                  onFitWidth={() => {
                    const ptW = activeDoc.pages[currentPage]?.widthPt || 595.28;
                    const target = (viewportWidth - 72) / ptW;
                    setZoom(clampZoom(target));
                  }}
                  onChangeViewMode={setViewMode}
                  spellCheckEnabled={appPrefs.spellCheckEnabled}
                />

                <RightToolPanel
                  doc={activeDoc}
                  section={rightSection}
                  onChangeSection={setRightSection}
                  activeTool={activeTool}
                  onSelectTool={setActiveTool}
                  toolColor={toolColor}
                  onToolColorChange={setToolColor}
                  toolStrokeWidth={toolStrokeWidth}
                  onToolStrokeWidthChange={setToolStrokeWidth}
                  toolFontSize={toolFontSize}
                  onToolFontSizeChange={setToolFontSize}
                  activeStampLabel={activeStampLabel}
                  onStampLabelChange={setActiveStampLabel}
                  measureUnit={measureUnit}
                  onMeasureUnitChange={setMeasureUnit}
                  selectedAnnot={selectedAnnot}
                  selectedField={selectedField}
                  onUpdateAnnotation={(id, patch) =>
                    updateActiveDoc({
                      annotations: activeDoc.annotations.map((a) =>
                        a.id === id ? { ...a, ...patch } : a
                      ),
                    })
                  }
                  onDeleteAnnotation={(id) => {
                    commitHistory(
                      activeDoc.annotations.filter((a) => a.id !== id),
                      activeDoc.formFields
                    );
                    setSelectedAnnotId(null);
                  }}
                  onUpdateFormField={(id, patch) =>
                    updateActiveDoc({
                      formFields: activeDoc.formFields.map((f) =>
                        f.id === id ? { ...f, ...patch } : f
                      ),
                    })
                  }
                  onDeleteFormField={(id) => {
                    commitHistory(
                      activeDoc.annotations,
                      activeDoc.formFields.filter((f) => f.id !== id)
                    );
                    setSelectedFieldId(null);
                  }}
                  formMode={formMode}
                  onFormModeChange={setFormMode}
                  signatures={signatures}
                  activeSignature={activeSignature}
                  onSelectSignature={setActiveSignature}
                  onDeleteSignature={(id) => {
                    const next = signatures.filter((s) => s.id !== id);
                    setSignatures(next);
                    saveSignatures(next);
                    if (activeSignature?.id === id) setActiveSignature(next[0] || null);
                  }}
                  onOpenSignatureModal={() => setSigModalOpen(true)}
                  onUpdateDoc={updateActiveDoc}
                  onApplyRedactions={async () => {
                    // Burn redactions permanently into rasterized PDF pixels so underlying text is stripped!
                    const redactedBytes = await rasterizePdf(activeDoc, {
                      scale: 1.65,
                      jpegQuality: 0.9,
                    });
                    await reloadActiveDocBytes(redactedBytes, {
                      keepAnnotations: false,
                      keepForms: false,
                      toast: tp('toastRedacted'),
                    });
                  }}
                  onSanitizeMetadata={async () => {
                    const clean = await exportModifiedPdf(activeDoc, { stripMetadata: true });
                    await reloadActiveDocBytes(clean, {
                      toast: tp('toastSanitized'),
                    });
                  }}
                  onCompressPdf={async (scale, quality, grayscale) => {
                    const compressed = await rasterizePdf(activeDoc, {
                      scale,
                      jpegQuality: quality,
                      grayscale,
                    });
                    downloadBytes(
                      compressed,
                      `${activeDoc.name.replace(/\.pdf$/i, '')}_optimize.pdf`
                    );
                    showToast(tp('toastOptimized'));
                    return compressed.byteLength;
                  }}
                  onFlattenPdf={async () => {
                    const flat = await rasterizePdf(activeDoc, {
                      scale: 1.6,
                      jpegQuality: 0.88,
                    });
                    await reloadActiveDocBytes(flat, {
                      keepAnnotations: false,
                      keepForms: false,
                      toast: tp('toastFlattened'),
                    });
                  }}
                  onGrayscalePdf={async () => {
                    const gray = await rasterizePdf(activeDoc, {
                      scale: 1.5,
                      jpegQuality: 0.84,
                      grayscale: true,
                    });
                    downloadBytes(
                      gray,
                      `${activeDoc.name.replace(/\.pdf$/i, '')}_gri_baski.pdf`
                    );
                    showToast(tp('toastOptimized'));
                  }}
                  onExportEnhancedScan={async () => {
                    const enhanced = await rasterizePdf(activeDoc, {
                      scale: 1.7,
                      jpegQuality: 0.9,
                      scanEnhance: activeDoc.scanEnhance,
                    });
                    downloadBytes(
                      enhanced,
                      `${activeDoc.name.replace(/\.pdf$/i, '')}_enhanced.pdf`
                    );
                    showToast(tp('toastScanExported'));
                  }}
                  onExportText={() => {
                    downloadBlob(
                      new Blob([exportDocumentAsText(activeDoc)], { type: 'text/plain;charset=utf-8' }),
                      `${activeDoc.name.replace(/\.pdf$/i, '')}.txt`
                    );
                    showToast(`${activeDoc.name.replace(/\.pdf$/i, '')}.txt`);
                  }}
                  onExportFormJson={() => {
                    const payload = JSON.stringify(
                      activeDoc.formFields.map((f) => ({
                        name: f.name,
                        label: f.label,
                        type: f.type,
                        value: f.type === 'checkbox' || f.type === 'radio' ? f.checked : f.value,
                      })),
                      null,
                      2
                    );
                    downloadBlob(
                      new Blob([payload], { type: 'application/json;charset=utf-8' }),
                      `${activeDoc.name.replace(/\.pdf$/i, '')}_form_data.json`
                    );
                    showToast(`${activeDoc.name.replace(/\.pdf$/i, '')}_form_data.json`);
                  }}
                  onImportFormJson={(file) => {
                    const reader = new FileReader();
                    reader.onload = () => {
                      try {
                        const rows = JSON.parse(String(reader.result || '[]')) as Array<{
                          name: string;
                          value: string | boolean;
                        }>;
                        const nextFields = activeDoc.formFields.map((f) => {
                          const hit = rows.find((r) => r.name === f.name);
                          if (!hit) return f;
                          if (f.type === 'checkbox' || f.type === 'radio') {
                            return { ...f, checked: Boolean(hit.value) };
                          }
                          return { ...f, value: String(hit.value ?? '') };
                        });
                        commitHistory(activeDoc.annotations, nextFields);
                        showToast(tp('toastFormImported'));
                      } catch {
                        showToast(tp('toastInvalidJson'), 'error');
                      }
                    };
                    reader.readAsText(file);
                  }}
                  actionPipelines={actionPipelines}
                  onRunActionPipeline={async (pipeline) => {
                    let working = { ...activeDoc };
                    let doSanitize = false;
                    let doGray = false;
                    let doFlatten = false;
                    for (const step of pipeline.steps) {
                      if (!step.enabled) continue;
                      if (step.type === 'watermark') {
                        working = {
                          ...working,
                          watermark: { ...working.watermark, enabled: true, text: step.param && step.param !== 'GİZLİ' ? step.param : tp('stampConfidential') },
                        };
                      } else if (step.type === 'header-footer') {
                        working = {
                          ...working,
                          headerFooter: { ...working.headerFooter, enabled: true },
                        };
                      } else if (step.type === 'bates') {
                        working = {
                          ...working,
                          bates: { ...working.bates, enabled: true, prefix: step.param || 'DOC-' },
                        };
                      } else if (step.type === 'set-metadata') {
                        working = {
                          ...working,
                          metadata: { ...working.metadata, language: bcp47 || (lang === 'tr' ? 'tr-TR' : 'en-US') },
                        };
                      } else if (step.type === 'sanitize') doSanitize = true;
                      else if (step.type === 'grayscale') doGray = true;
                      else if (step.type === 'flatten') doFlatten = true;
                    }
                    let resultBytes: Uint8Array;
                    if (doFlatten || doGray) {
                      resultBytes = await rasterizePdf(working, {
                        scale: 1.5,
                        jpegQuality: 0.85,
                        grayscale: doGray,
                      });
                    } else {
                      resultBytes = await exportModifiedPdf(working, { stripMetadata: doSanitize });
                    }
                    await reloadActiveDocBytes(resultBytes, {
                      keepAnnotations: !(doFlatten || doGray),
                      keepForms: !(doFlatten || doGray),
                      toast: tp('toastActionDone', { name: pipeline.name }),
                    });
                  }}
                  onOpenAddBookmark={() => {
                    setLeftOpen(true);
                    setLeftTab('bookmarks');
                  }}
                  currentPage={currentPage}
                  aiEnabled={appPrefs.aiEnabled}
                  onToggleAi={(enabled) => {
                    updateAppPrefs({ aiEnabled: enabled });
                    showToast(enabled ? t('toastAiOn') : t('toastAiOff'));
                  }}
                  spellCheckEnabled={appPrefs.spellCheckEnabled}
                  onToggleSpellCheck={(enabled) => {
                    updateAppPrefs({ spellCheckEnabled: enabled });
                    showToast(enabled ? t('toastSpellOn') : t('toastSpellOff'));
                  }}
                  onAddTextToPage={(text) => {
                    const id = `ai-txt-${Date.now()}`;
                    const annot: PdfAnnotation = {
                      id,
                      pageIndex: currentPage,
                      kind: 'text',
                      x: 0.1,
                      y: 0.16,
                      width: 0.62,
                      height: 0.16,
                      text,
                      color: '#14161A',
                      fontSize: 12,
                      author: authorName,
                      createdAt: new Date().toISOString(),
                    };
                    commitHistory([...activeDoc.annotations, annot], activeDoc.formFields);
                    setSelectedAnnotId(id);
                    setActiveTool('select');
                    showToast(t('toastAiInserted'));
                  }}
                  pdfJsDoc={activePdfJs}
                  onEncryptAndDownload={async (opts) => {
                    const exported = await exportModifiedPdf(activeDoc);
                    const encrypted = await encryptPdfBytes(exported, opts);
                    downloadBytes(
                      encrypted,
                      `${activeDoc.name.replace(/\.pdf$/i, '')}_encrypted.pdf`,
                    );
                    showToast(te('encDoneDownload'));
                  }}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
              <p className="text-[15px] text-[#525866] dark:text-[#A6ADBB]">
                {t('noDocOpen')}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-9 px-4 text-[13px] font-semibold text-white bg-[#C8282B] rounded-md"
                >
                  {t('openPdf')}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenTemplate('report-template')}
                  className="h-9 px-4 text-[13px] font-medium bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6]"
                >
                  {t('openTemplateBtn')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <SignatureModal
        open={sigModalOpen}
        defaultName={userProfile.fullName}
        onClose={() => setSigModalOpen(false)}
        onSave={(sig) => {
          const next = [sig, ...signatures];
          setSignatures(next);
          saveSignatures(next);
          setActiveSignature(sig);
          setActiveTool('signature');
          setRightSection('fill-sign');
          showToast(tp('toastSigSaved'));
        }}
      />

      <CreatePdfModal
        open={createModalOpen}
        defaultAuthor={userProfile.fullName}
        aiEnabled={appPrefs.aiEnabled}
        onToggleAi={(enabled) => updateAppPrefs({ aiEnabled: enabled })}
        spellCheckEnabled={appPrefs.spellCheckEnabled}
        onToggleSpellCheck={(enabled) => updateAppPrefs({ spellCheckEnabled: enabled })}
        onClose={() => setCreateModalOpen(false)}
        onCreated={async (name, bytes) => {
          await openPdfBytes(name, bytes, { switchToEditor: true });
          showToast(t('toastCreated', { name }));
        }}
      />

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectTool={handleLaunchTool}
      />

      <ExportModal
        open={exportModalOpen}
        doc={activeDoc}
        onClose={() => setExportModalOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <PasswordModal
        open={Boolean(passwordPrompt)}
        fileName={passwordPrompt?.name || ''}
        error={passwordPrompt?.error}
        onClose={() => setPasswordPrompt(null)}
        onSubmit={(pwd) => {
          if (!passwordPrompt) return;
          openPdfBytes(passwordPrompt.name, passwordPrompt.bytes, { password: pwd });
        }}
      />

      <ProfileModal
        open={profileModalOpen}
        profile={userProfile}
        onClose={() => setProfileModalOpen(false)}
        onSave={(nextProfile) => {
          setUserProfile(nextProfile);
          saveUserProfile(nextProfile);
          showToast(t('toastProfileSaved'));
        }}
      />

      <SettingsModal
        open={settingsModalOpen}
        onClose={() => setSettingsModalOpen(false)}
        theme={theme}
        onSetTheme={setTheme}
        viewMode={viewMode}
        onSetViewMode={setViewMode}
        measureUnit={measureUnit}
        onSetMeasureUnit={setMeasureUnit}
        aiEnabled={appPrefs.aiEnabled}
        onToggleAi={(enabled) => {
          updateAppPrefs({ aiEnabled: enabled });
          showToast(enabled ? t('toastAiOn') : t('toastAiOff'));
        }}
        spellCheckEnabled={appPrefs.spellCheckEnabled}
        onToggleSpellCheck={(enabled) => {
          updateAppPrefs({ spellCheckEnabled: enabled });
          showToast(enabled ? t('toastSpellOn') : t('toastSpellOff'));
        }}
        defaultHandlerStatus={appPrefs.defaultPdfHandlerStatus}
        onOpenDefaultHandler={() => setDefaultHandlerModalOpen(true)}
        userProfile={userProfile}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        recentsCount={recents.length}
        signaturesCount={signatures.length}
        savedTabsCount={tabs.length}
        onClearRecents={() => {
          setRecents([]);
          saveRecentDocs([]);
          showToast(t('toastHistoryCleared'));
        }}
        onClearSession={async () => {
          await clearSessionTabs();
          showToast(te('toastSessionCleared'));
        }}
      />

      <DefaultHandlerModal
        open={defaultHandlerModalOpen}
        status={appPrefs.defaultPdfHandlerStatus}
        onDecision={(nextStatus: DefaultHandlerStatus, feedback: string) => {
          updateAppPrefs({ defaultPdfHandlerStatus: nextStatus });
          setDefaultHandlerModalOpen(false);
          showToast(feedback);
        }}
        onClose={() => setDefaultHandlerModalOpen(false)}
      />

      {/* Quiet Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg text-[13px] font-medium border no-print ${
            toast.kind === 'error'
              ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] dark:bg-[#2B1719] dark:text-[#FCA5A5] dark:border-[#7F1D1D]'
              : 'bg-[#14161A] text-white border-[#282D38] dark:bg-white dark:text-[#14161A]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
