import { useState } from 'react';
import {
  Download,
  FolderOpen,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { PdfTabDocument, WorkspaceView } from '../types/pdf';
import { useI18n } from '../i18n';
import { useExtraI18n } from '../i18n/extra';

interface TopChromeProps {
  workspaceView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
  tabs: PdfTabDocument[];
  activeTabId: string | null;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onReorderTabs?: (fromId: string, toId: string) => void;
  onOpenFileClick: () => void;
  onOpenCreateModal: () => void;
  onOpenCommandPalette: () => void;
  onOpenExportModal: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  userLabel: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function TopChrome({
  workspaceView,
  onChangeView,
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onReorderTabs,
  onOpenFileClick,
  onOpenCreateModal,
  onOpenCommandPalette,
  onOpenExportModal,
  onOpenSettings,
  onOpenProfile,
  userLabel,
  theme,
  onToggleTheme,
}: TopChromeProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const [dragTabId, setDragTabId] = useState<string | null>(null);
  const [dragOverTabId, setDragOverTabId] = useState<string | null>(null);
  const hasActiveDoc = Boolean(activeTabId && tabs.some((tab) => tab.id === activeTabId));

  const navItems: Array<{ id: WorkspaceView; label: string }> = [
    { id: 'home', label: t('navHome') },
    { id: 'editor', label: t('navEditor') },
    { id: 'tools', label: t('navTools') },
    { id: 'organize', label: t('navOrganize') },
    { id: 'combine', label: t('navCombine') },
    { id: 'compare', label: t('navCompare') },
  ];

  return (
    <div className="shrink-0 bg-white dark:bg-[#171A21] border-b border-[#E4E6EB] dark:border-[#282D38] select-none z-30">
      {/* Main 3-zone top bar */}
      <header className="h-13 px-4 md:px-5 flex items-center justify-between gap-2 lg:gap-5">
        {/* Zone 1: Folio mark + wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('home')}
          className="inline-flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-[#14161A] dark:text-[#F1F3F6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] rounded-md"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M4 2.5h8.2L16.5 6.8V16a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 16V4A1.5 1.5 0 0 1 4 2.5Z"
              fill="#C8282B"
            />
            <path
              d="M12 2.5V6a1 1 0 0 0 1 1h3.5"
              fill="#FFFFFF"
              fillOpacity="0.35"
            />
            <rect x="5.5" y="10" width="7.5" height="1.4" rx="0.7" fill="#FFFFFF" />
            <rect x="5.5" y="13" width="5" height="1.4" rx="0.7" fill="#FFFFFF" fillOpacity="0.82" />
          </svg>
          <span>Folio</span>
        </button>

        {/* Zone 2: Single-line navigation links (full height so active indicator never clips) */}
        <nav
          aria-label={t('appSubtitle')}
          className="hidden md:flex h-full items-stretch gap-1 lg:gap-2.5 xl:gap-4 text-[13px] font-medium min-w-0"
        >
          {navItems.map((item) => {
            const active = workspaceView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`relative px-1.5 lg:px-2 flex items-center whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8282B] ${
                  active
                    ? 'text-[#14161A] dark:text-white font-semibold'
                    : 'text-[#525866] dark:text-[#A6ADBB] hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-1.5 right-1.5 bottom-0 h-[2px] bg-[#C8282B] dark:bg-[#E04346] rounded-t-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions & Settings */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label={t('searchTools')}
            title={`${t('searchTools')} (⌘K)`}
            className="hidden sm:inline-flex items-center justify-center gap-2.5 h-8 w-8 xl:w-auto xl:px-3 text-[12.5px] font-medium text-[#525866] dark:text-[#A6ADBB] bg-[#F3F4F6] dark:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white border border-[#E4E6EB] dark:border-[#282D38] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          >
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{t('searchTools')}</span>
            <kbd className="hidden xl:inline font-mono text-[10px] text-[#6E7485] dark:text-[#94A3B8] pl-2 border-l border-[#D6DAE1] dark:border-[#343B48] tracking-wider">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenFileClick}
            aria-label={t('openPdf')}
            title={`${t('openPdf')} (⌘O)`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          >
            <FolderOpen className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label={t('userInfo')}
            title={userLabel ? `${t('userInfo')}: ${userLabel}` : t('userInfo')}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-md text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          >
            <User className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')}
            title={theme === 'dark' ? t('themeLight') : t('themeDark')}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-md text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t('settings')}
            title={`${t('settings')} (⌘,)`}
            className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            disabled={!hasActiveDoc}
            className="ml-1 inline-flex items-center gap-1.5 h-8 px-3 sm:px-3.5 text-[12.5px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] dark:hover:bg-[#C8282B] disabled:opacity-45 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#C8282B]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('savePdf')}</span>
          </button>
        </div>
      </header>

      {/* Mobile navigation strip — scrollable so longer translated labels never clip */}
      <nav
        aria-label={t('appSubtitle')}
        className="md:hidden flex items-center gap-1 px-2 pb-2 text-[11.5px] font-medium overflow-x-auto no-scrollbar"
      >
        {navItems.map((item) => {
          const active = workspaceView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`px-2.5 py-1.5 rounded-md whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C] font-semibold'
                  : 'text-[#525866] dark:text-[#A6ADBB]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Open Document Tabs */}
      {tabs.length > 0 && (workspaceView === 'editor' || workspaceView === 'organize') && (
        <div
          role="tablist"
          aria-label={t('navHome')}
          className="h-9 px-3 flex items-center gap-1 bg-[#F7F8FA] dark:bg-[#13161C] border-t border-[#E4E6EB] dark:border-[#282D38] overflow-x-auto no-scrollbar"
        >
          {tabs.map((tab) => {
            const active = tab.id === activeTabId;
            const isOver = dragOverTabId === tab.id && dragTabId !== tab.id;
            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={active}
                draggable={Boolean(onReorderTabs && tabs.length > 1)}
                title={tabs.length > 1 && onReorderTabs ? te('vpDragTabHint') : tab.name}
                onDragStart={(e) => {
                  setDragTabId(tab.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', tab.id);
                }}
                onDragOver={(e) => {
                  if (!onReorderTabs || !dragTabId || dragTabId === tab.id) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  setDragOverTabId(tab.id);
                }}
                onDragLeave={() => {
                  setDragOverTabId((cur) => (cur === tab.id ? null : cur));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromId = dragTabId || e.dataTransfer.getData('text/plain');
                  if (onReorderTabs && fromId && fromId !== tab.id) {
                    onReorderTabs(fromId, tab.id);
                  }
                  setDragTabId(null);
                  setDragOverTabId(null);
                }}
                onDragEnd={() => {
                  setDragTabId(null);
                  setDragOverTabId(null);
                }}
                className={`group flex items-center gap-2 h-7 max-w-[240px] pl-3 pr-1.5 rounded-md text-[12px] transition-colors shrink-0 ${
                  tabs.length > 1 && onReorderTabs ? 'cursor-grab active:cursor-grabbing' : ''
                } ${
                  isOver
                    ? 'ring-2 ring-[#C8282B] dark:ring-[#E04346]'
                    : ''
                } ${
                  active
                    ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-[#F1F3F6] font-semibold border border-[#E4E6EB] dark:border-[#282D38]'
                    : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-[#EBEDF0] dark:hover:bg-[#1A1D25]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className="truncate text-left focus-visible:outline-none"
                  title={tab.name}
                >
                  {tab.name}
                  {tab.isModified ? ' *' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  aria-label={t('close')}
                  className="w-5 h-5 inline-flex items-center justify-center rounded hover:bg-[#E4E6EB] dark:hover:bg-[#2F3542] text-[#6E7485] hover:text-[#14161A] dark:hover:text-white shrink-0"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={onOpenCreateModal}
            aria-label={t('newPdf')}
            title={t('newPdf')}
            className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#525866] dark:text-[#A6ADBB] hover:bg-[#EBEDF0] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
