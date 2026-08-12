import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Share2, Download, Image, Pencil, Pin, Plus, FileText, Trash2 } from 'lucide-react';
import IconBox from './IconBox';
import Logo from './Logo';

export type SessionTab = 'answer' | 'images';

type SessionTopBarProps = {
  sessionName?: string;
  onRenameSession?: (name: string) => void;
  tabs?: SessionTab[];
  activeTab?: SessionTab;
  onTabChange?: (tab: SessionTab) => void;
  rightActions?: ReactNode;
};

const tabMeta: Record<SessionTab, { label: string; render: (active: boolean) => ReactNode }> = {
  answer: {
    label: 'Answer',
    render: () => <Logo size={20} className="text-text-primary" />,
  },
  images: {
    label: 'Images',
    render: () => <IconBox icon={Image} size={18} className="text-text-primary" />,
  },
};

export default function SessionTopBar({
  sessionName = 'Session Name',
  onRenameSession,
  tabs,
  activeTab,
  onTabChange,
  rightActions,
}: SessionTopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(sessionName);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setRenaming(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [menuOpen]);

  const startRename = () => {
    setDraftName(sessionName);
    setRenaming(true);
  };

  const commitRename = () => {
    const trimmed = draftName.trim();
    if (trimmed) onRenameSession?.(trimmed);
    setRenaming(false);
  };

  return (
    <div className="relative z-10 flex w-full items-center justify-between border-b border-white/10 px-[18px]">
      <button
        type="button"
        onClick={() => setMenuOpen((o) => !o)}
        className="flex h-full shrink-0 items-center gap-[10px] py-[24.5px]"
      >
        <span className="text-[16px] font-normal text-text-primary whitespace-nowrap">{sessionName}</span>
        <IconBox icon={ChevronDown} size={18} className="text-text-primary" />
      </button>

      {menuOpen && (
        <div
          ref={menuRef}
          className="absolute left-[18px] top-[61px] z-20 flex w-[334px] flex-col items-start gap-[9px] overflow-clip rounded-[12px] border border-white/10 bg-surface p-[10px]"
        >
          {renaming ? (
            <input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') {
                  setDraftName(sessionName);
                  setRenaming(false);
                }
              }}
              onBlur={commitRename}
              className="w-full rounded-[8px] bg-canvas px-[12px] py-[8px] text-[14px] font-medium text-white outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={startRename}
              className="flex w-full items-center gap-[10px] overflow-clip rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={Pencil} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">{sessionName}</span>
            </button>
          )}

          <div className="flex w-full items-center justify-between px-[12px] text-[12px] font-normal text-text-muted">
            <span>Session started on</span>
            <span>Aug 21, 20.58</span>
          </div>
          <div className="flex w-full items-center justify-between px-[12px] text-[12px] font-normal text-text-muted">
            <span>Session last edited on</span>
            <span>Aug 28, 10.25</span>
          </div>

          <div className="h-px w-full bg-white/10" />

          <div className="flex w-full flex-col items-start">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={Pin} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">Pin</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={Plus} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">Add to project</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={FileText} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">Export as PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={FileText} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">Export as Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
            >
              <IconBox icon={FileText} size={18} className="text-text-primary" />
              <span className="text-[14px] font-medium text-white whitespace-nowrap">Export as DOCX</span>
            </button>
          </div>

          <div className="h-px w-full bg-white/10" />

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="flex w-full items-center gap-[10px] rounded-[8px] px-[12px] py-[8px] hover:bg-white/[0.06]"
          >
            <IconBox icon={Trash2} size={18} className="text-[#ff5d5d]" />
            <span className="text-[14px] font-medium text-[#ff5d5d] whitespace-nowrap">Delete</span>
          </button>
        </div>
      )}

      <div className="flex h-full flex-1 items-end justify-center overflow-clip">
        {tabs && tabs.length > 0 && (
          <div className="flex items-end gap-[18px]">
            {tabs.map((tab) => {
              const isActive = tab === activeTab;
              const meta = tabMeta[tab];
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange?.(tab)}
                  className={`flex h-[60px] items-center justify-center gap-[6px] py-[18px] ${
                    isActive ? 'border-b border-white' : ''
                  }`}
                >
                  {meta.render(isActive)}
                  <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">{meta.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-[8px] py-[18px]">
        {rightActions ?? (
          <>
            <button
              type="button"
              className="flex shrink-0 items-center gap-[10px] rounded-nav border border-white/10 bg-canvas px-[10px] py-[6px] hover:bg-white/[0.06]"
            >
              <IconBox icon={Share2} size={18} className="text-text-primary" />
              <span className="text-[14px] font-normal text-text-primary whitespace-nowrap">Share</span>
            </button>
            <button
              type="button"
              className="flex shrink-0 items-center gap-[6px] rounded-nav bg-white px-[10px] py-[6px] hover:bg-white/90"
            >
              <IconBox icon={Download} size={18} className="text-canvas" />
              <span className="text-[14px] font-normal text-black whitespace-nowrap">Download Comet</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
