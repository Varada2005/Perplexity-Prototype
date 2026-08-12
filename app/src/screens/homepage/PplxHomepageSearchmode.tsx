import { useEffect, useRef } from 'react';
import { Check, Link, Plug, Folder } from 'lucide-react';
import Sidebar, { type SidebarNavKey } from '../../components/Sidebar';
import TopBar from '../../components/TopBar';
import Composer, { type AttachMode } from '../../components/Composer';
import IconBox from '../../components/IconBox';

type PplxHomepageSearchmodeProps = {
  value?: string;
  onChange?: (value: string) => void;
  onVoiceClick?: () => void;
  onMicClick?: () => void;
  onSubmit?: (value: string) => void;
  onClose?: () => void;
  onAttachAction?: (action: 'upload' | 'connectors' | 'projects') => void;
  attachModes: AttachMode[];
  onToggleMode: (mode: AttachMode) => void;
  onNew?: () => void;
  onNav?: (key: SidebarNavKey) => void;
};

export default function PplxHomepageSearchmode({
  value = '',
  onChange,
  onVoiceClick,
  onMicClick,
  onSubmit,
  onClose,
  onAttachAction,
  attachModes,
  onToggleMode,
  onNew,
  onNav,
}: PplxHomepageSearchmodeProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose?.();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [onClose]);

  const isActive = (mode: AttachMode) => attachModes.includes(mode);

  return (
    <div className="flex size-full items-center bg-canvas">
      <Sidebar onNew={onNew} onNav={onNav} />
      <div className="flex h-full min-w-0 flex-1 flex-col items-start overflow-clip">
        <TopBar />
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center overflow-clip pb-[72px]">
          <div className="flex w-full max-w-[700px] shrink-0 flex-col items-start justify-center gap-[24px]">
            <div className="flex flex-col items-start gap-[8px] px-[18px]">
              <p className="text-[14px] font-normal text-label-muted whitespace-nowrap">Search</p>
              <p className="text-[24px] font-normal text-text-primary whitespace-nowrap">What do you want to know?</p>
            </div>

            <div className="relative w-full">
              <Composer
                value={value}
                onChange={onChange}
                onVoiceClick={onVoiceClick}
                onMicClick={onMicClick}
                onSubmit={onSubmit}
                onPlusClick={onClose}
                plusActive
                attachModes={attachModes}
                onRemoveAttachMode={onToggleMode}
              />

              <div
                ref={popoverRef}
                className="absolute left-[16px] top-[64px] z-10 flex w-[220px] flex-col items-start gap-[12px] overflow-clip rounded-[12px] border border-white/10 bg-surface p-[10px]"
              >
                <button
                  type="button"
                  onClick={() => onToggleMode('web')}
                  className="flex h-[16px] w-full items-center gap-[12px]"
                >
                  <span
                    className={`flex size-[16px] shrink-0 items-center justify-center rounded-[5px] ${
                      isActive('web') ? 'bg-[#3f7e8b]' : 'border border-white/10'
                    }`}
                  >
                    {isActive('web') && <IconBox icon={Check} size={10} strokeWidth={3} className="text-white" />}
                  </span>
                  <span className="text-[14px] font-medium text-text-primary whitespace-nowrap">Web</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleMode('research')}
                  className="flex h-[16px] w-full items-center gap-[12px]"
                >
                  <span
                    className={`flex size-[16px] shrink-0 items-center justify-center rounded-[5px] ${
                      isActive('research') ? 'bg-[#3f7e8b]' : 'border border-white/10'
                    }`}
                  >
                    {isActive('research') && <IconBox icon={Check} size={10} strokeWidth={3} className="text-white" />}
                  </span>
                  <span className="text-[14px] font-medium text-text-primary whitespace-nowrap">Research</span>
                </button>

                <div className="flex w-full flex-col items-start gap-[18px] border-t border-white/10 pt-[12px]">
                  <button
                    type="button"
                    onClick={() => onAttachAction?.('upload')}
                    className="flex h-[16px] w-full items-center gap-[12px]"
                  >
                    <IconBox icon={Link} size={16} className="text-text-primary" />
                    <span className="text-[14px] font-medium text-text-primary whitespace-nowrap">Upload files or images</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAttachAction?.('connectors')}
                    className="flex h-[16px] w-full items-center gap-[12px]"
                  >
                    <IconBox icon={Plug} size={16} className="text-text-primary" />
                    <span className="text-[14px] font-medium text-text-primary whitespace-nowrap">Connectors</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAttachAction?.('projects')}
                    className="flex h-[16px] w-full items-center gap-[12px]"
                  >
                    <IconBox icon={Folder} size={16} className="text-text-primary" />
                    <span className="text-[14px] font-medium text-text-primary whitespace-nowrap">Projects</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
