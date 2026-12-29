import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  CalendarArrowDown,
  Download,
  Moon,
  MoreHorizontal,
  Redo2,
  Sun,
  Timer,
  Undo2,
  Upload,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import LiveClockWidget from '../Clock/LiveClockWidget';
import { downloadIcsFile } from '../../utils/icsCalendar';

export default function Header({
  tasks,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onImportTasks,
  onOpenFocus,
  notificationPermission,
  onRequestNotifications,
}) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const handleExportJson = () => {
    const payload = JSON.stringify(
      { version: 2, exportedAt: new Date().toISOString(), tasks },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `essentiafy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setMenuOpen(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed?.tasks;
        if (Array.isArray(list) && list.length > 0) {
          onImportTasks(list);
        }
      } catch {
        // ignore invalid json
      }
    };
    reader.readAsText(file);
    e.target.value = '';
    setMenuOpen(false);
  };

  return (
    <header className="navbar-morphic sticky top-0 z-30 text-[var(--c-nav-ink)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Crisp Geometric Brand Wordmark */}
        <a href="#top" className="group flex shrink-0 items-center gap-2 focus:outline-none">
          <span className="navbar-focus-3d flex h-7 w-7 items-center justify-center rounded-md font-mono text-xs font-bold">
            E+
          </span>
          <span className="text-base font-bold tracking-tight text-[var(--c-nav-ink)]">
            Essentiafy
          </span>
        </a>

        {/* Center Live Clock & Next Task */}
        <LiveClockWidget tasks={tasks} onOpenFocus={onOpenFocus} />

        {/* Right Controls — 3D morphic rounded-md */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onOpenFocus(null)}
            className="navbar-focus-3d inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold active:scale-[0.98] sm:px-3.5"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>
              Focus<span className="hidden sm:inline"> Mode</span>
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'velvet' ? 'Switch to Rose Quartz (Light)' : 'Switch to Velvet Noir'}
            aria-label="Toggle theme"
            className="navbar-chip-3d flex h-8 w-8 items-center justify-center rounded-md text-white"
          >
            {theme === 'velvet' ? (
              <Sun className="navbar-icon-3d h-4 w-4 stroke-[2.2]" />
            ) : (
              <Moon className="navbar-icon-3d h-4 w-4 stroke-[2.2]" />
            )}
          </button>

          {/* Compact Liquid Glass Tools Popover */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Workspace tools"
              aria-expanded={menuOpen}
              className="navbar-chip-3d flex h-8 w-8 items-center justify-center rounded-md text-white"
            >
              <MoreHorizontal className="navbar-icon-3d h-4 w-4 stroke-[2.2]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 max-w-[calc(100vw-1.5rem)]">
                <div className="liquid-card rounded-md p-1.5 shadow-2xl">
                  <div className="flex gap-1 border-b border-line/60 pb-1.5">
                    <button
                      type="button"
                      disabled={!canUndo}
                      onClick={() => {
                        onUndo();
                        setMenuOpen(false);
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-ink transition hover:bg-accent/15 disabled:opacity-35"
                    >
                      <Undo2 className="h-3.5 w-3.5" />
                      Undo
                    </button>
                    <button
                      type="button"
                      disabled={!canRedo}
                      onClick={() => {
                        onRedo();
                        setMenuOpen(false);
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-ink transition hover:bg-accent/15 disabled:opacity-35"
                    >
                      <Redo2 className="h-3.5 w-3.5" />
                      Redo
                    </button>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    {notificationPermission !== 'unsupported' && (
                      <button
                        type="button"
                        onClick={() => {
                          onRequestNotifications();
                          setMenuOpen(false);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-ink transition hover:bg-accent/15"
                      >
                        {notificationPermission === 'granted' ? (
                          <Bell className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <BellOff className="h-3.5 w-3.5 text-muted" />
                        )}
                        <span>
                          {notificationPermission === 'granted'
                            ? 'Reminders Enabled'
                            : 'Enable Browser Alerts'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        downloadIcsFile(tasks.filter((t) => !t.completed));
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-ink transition hover:bg-accent/15"
                    >
                      <CalendarArrowDown className="h-3.5 w-3.5 text-accent-soft" />
                      <span>Export Schedule (.ics)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-ink transition hover:bg-accent/15"
                    >
                      <Download className="h-3.5 w-3.5 text-muted" />
                      <span>Backup JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-ink transition hover:bg-accent/15"
                    >
                      <Upload className="h-3.5 w-3.5 text-muted" />
                      <span>Restore JSON</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </header>
  );
}
