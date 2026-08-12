import { Compass, Heart, LineChart, Wallet, GraduationCap, Award, VenetianMask } from 'lucide-react';
import IconBox from './IconBox';

const QUICK_LINKS: { label: string; icon: typeof Compass; iconColor: string }[] = [
  { label: 'Discover', icon: Compass, iconColor: '#4F8EF7' },
  { label: 'Health', icon: Heart, iconColor: '#E5484D' },
  { label: 'Finance', icon: LineChart, iconColor: '#3FB8D9' },
  { label: 'Personal CFO', icon: Wallet, iconColor: '#D6D5D4' },
  { label: 'Academic', icon: GraduationCap, iconColor: '#C78304' },
  { label: 'Patents', icon: Award, iconColor: '#D6D5D4' },
];

export default function TopBar() {
  return (
    <div className="flex w-full items-center justify-between overflow-clip p-[18px]">
      <div className="flex shrink-0 items-center justify-center gap-[8px]">
        {QUICK_LINKS.map(({ label, icon, iconColor }) => (
          <button
            key={label}
            type="button"
            className="flex shrink-0 items-center justify-center gap-[6px] rounded-[4px] border border-white/10 bg-surface px-[8px] py-[4px] hover:bg-white/[0.06]"
          >
            <IconBox icon={icon} size={13} style={{ color: iconColor }} />
            <span className="text-[12px] font-normal text-text-primary whitespace-nowrap">{label}</span>
          </button>
        ))}
      </div>
      <div className="flex shrink-0 items-center gap-[8px]">
        <button
          type="button"
          aria-label="Incognito"
          className="flex h-[32px] w-[36px] shrink-0 items-center justify-center rounded-nav border border-white/10 hover:bg-white/[0.06]"
        >
          <IconBox icon={VenetianMask} size={16} className="text-text-primary" />
        </button>
      </div>
    </div>
  );
}
