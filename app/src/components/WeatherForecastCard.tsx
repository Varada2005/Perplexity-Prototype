import { CloudSun, CloudRain, CloudLightning, Cloud } from 'lucide-react';
import IconBox from './IconBox';

type Day = {
  label: string;
  hi: number;
  lo: number;
  icon: typeof CloudSun;
};

const DAYS: Day[] = [
  { label: 'Sun', hi: 32, lo: 27, icon: CloudRain },
  { label: 'Mon', hi: 31, lo: 26, icon: CloudRain },
  { label: 'Tue', hi: 28, lo: 26, icon: CloudRain },
  { label: 'Wed', hi: 30, lo: 26, icon: CloudRain },
  { label: 'Thu', hi: 30, lo: 26, icon: CloudLightning },
  { label: 'Fri', hi: 30, lo: 26, icon: Cloud },
];

const HOURS = ['4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM'];
// Rough hourly temperature curve (°C) driving the graph line below.
const TREND = [30, 29, 28, 27, 27, 28, 29, 30];

function TrendGraph() {
  const w = 660;
  const h = 56;
  const min = 26;
  const max = 30;
  const points = TREND.map((v, i) => {
    const x = (i / (TREND.length - 1)) * w;
    const y = h - ((v - min) / (max - min)) * h;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex w-full flex-col gap-[6px]">
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" className="overflow-visible">
        <polyline points={points} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="flex w-full items-center justify-between">
        {HOURS.map((h) => (
          <span key={h} className="text-[10px] font-normal text-white/50 whitespace-nowrap">
            {h}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function WeatherForecastCard() {
  return (
    <div className="flex w-full shrink-0 flex-col gap-[18px] overflow-hidden rounded-[23px] bg-gradient-to-b from-[#5c7c9c] to-[#33465c] p-[18px] text-white">
      <div className="flex w-full items-start justify-between">
        <div className="flex items-center gap-[10px]">
          <IconBox icon={CloudSun} size={32} className="text-white" />
          <div className="flex items-baseline gap-[4px]">
            <span className="text-[32px] font-medium leading-none">30°</span>
            <span className="text-[13px] font-normal text-white/70">F / C</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-[2px]">
          <span className="text-[14px] font-medium">Mostly cloudy</span>
          <span className="text-[12px] font-normal text-white/70">32° / 27°</span>
        </div>
      </div>

      <div className="flex w-full flex-col gap-[2px]">
        <span className="text-[12px] font-normal text-white/85">
          Powai, Mumbai, India <span className="underline decoration-white/40 underline-offset-2">· Use precise location</span>
        </span>
        <span className="text-[11px] font-normal text-white/55">Sunday 3:32 PM</span>
      </div>

      <div className="flex w-full items-center justify-between">
        {DAYS.map(({ label, hi, lo, icon }) => (
          <div key={label} className="flex flex-col items-center gap-[6px]">
            <span className="text-[12px] font-medium text-white/85">{label}</span>
            <IconBox icon={icon} size={18} className="text-white" />
            <span className="text-[11px] font-normal text-white/70 whitespace-nowrap">
              {hi}° {lo}°
            </span>
          </div>
        ))}
      </div>

      <TrendGraph />

      <span className="self-end text-[10px] font-normal text-white/40">The AccuWeather® Forecast</span>
    </div>
  );
}
