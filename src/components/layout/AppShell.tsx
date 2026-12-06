import React, { useState } from 'react';
import {
  Plane,
  TicketPercent,
  Headphones,
  Ticket,
  SlidersHorizontal,
  X,
  CheckCircle2,
  Smartphone,
  Monitor,
  Wifi,
  BatteryCharging,
} from 'lucide-react';
import type { ActiveTab, SimulationScenario, ViewMode } from '../../types/flight';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  ticketCount: number;
  scenario: SimulationScenario;
  onChangeScenario: (scenario: SimulationScenario) => void;
  toastMessage: string | null;
  onDismissToast: () => void;
  children: React.ReactNode;
}

const SCENARIO_OPTIONS: { value: SimulationScenario; label: string; desc: string }[] = [
  { value: 'normal', label: 'Normal (1,4 dtk)', desc: 'Hasil penerbangan PP muncul cepat' },
  {
    value: 'slow_success',
    label: 'Loading Lama → Berhasil (7 dtk)',
    desc: 'Memicu status Extended Wait (>5 dtk) lalu berhasil',
  },
  {
    value: 'timeout',
    label: 'Timeout (15 dtk)',
    desc: 'Memicu Extended Wait lalu berhenti terkendali saat timeout',
  },
  { value: 'empty', label: 'Jadwal Tidak Ditemukan', desc: 'Menampilkan Empty State informatif' },
  { value: 'offline', label: 'Koneksi Terputus', desc: 'Simulasi jaringan offline saat mencari' },
  {
    value: 'server_error',
    label: 'Kendala Layanan',
    desc: 'Simulasi galat layanan dengan pesan non-teknis',
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  viewMode,
  onChangeViewMode,
  ticketCount,
  scenario,
  onChangeScenario,
  toastMessage,
  onDismissToast,
  children,
}) => {
  const [qaOpen, setQaOpen] = useState(false);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'search', label: 'Cari Tiket', icon: <Plane className="h-5 w-5" /> },
    {
      id: 'tickets',
      label: 'Tiket Saya',
      icon: <Ticket className="h-5 w-5" />,
      badge: ticketCount > 0 ? ticketCount : undefined,
    },
    { id: 'promo', label: 'Promo', icon: <TicketPercent className="h-5 w-5" /> },
    { id: 'help', label: 'Bantuan', icon: <Headphones className="h-5 w-5" /> },
  ];

  const currentScenarioLabel =
    SCENARIO_OPTIONS.find((s) => s.value === scenario)?.label ?? 'Normal';

  const qaPanel = qaOpen && (
    <div data-no-print="true" className="bg-[#005226] border-t border-white/15 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-white/95">
            Panel Simulasi Skenario Pengujian (QA / Mock API)
          </p>
          <button
            type="button"
            onClick={() => setQaOpen(false)}
            className="p-1 rounded-md hover:bg-white/10"
            aria-label="Tutup panel simulasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {SCENARIO_OPTIONS.map((opt) => {
            const selected = scenario === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChangeScenario(opt.value);
                  setQaOpen(false);
                }}
                className={`text-left p-2 rounded-lg border text-xs transition-colors ${
                  selected
                    ? 'bg-white text-[#005226] border-white font-semibold'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                <div className="leading-snug">{opt.label}</div>
                <div
                  className={`text-[11px] mt-0.5 leading-tight ${
                    selected ? 'text-[#475569] font-normal' : 'text-white/75'
                  }`}
                >
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const viewSwitcher = (
    <div
      role="group"
      aria-label="Pilih mode tampilan aplikasi"
      className="inline-flex items-center p-0.5 rounded-lg bg-black/20 border border-white/15"
    >
      <button
        type="button"
        onClick={() => onChangeViewMode('mobile')}
        aria-pressed={viewMode === 'mobile'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
          viewMode === 'mobile'
            ? 'bg-white text-[#005226] shadow-xs'
            : 'text-white/85 hover:text-white'
        }`}
      >
        <Smartphone className="h-3.5 w-3.5" />
        <span>Mobile App</span>
      </button>
      <button
        type="button"
        onClick={() => onChangeViewMode('desktop')}
        aria-pressed={viewMode === 'desktop'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
          viewMode === 'desktop'
            ? 'bg-white text-[#005226] shadow-xs'
            : 'text-white/85 hover:text-white'
        }`}
      >
        <Monitor className="h-3.5 w-3.5" />
        <span>Desktop Web</span>
      </button>
    </div>
  );

  const toastEl = toastMessage && (
    <div
      data-no-print="true"
      role="status"
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-50 w-[calc(100%-2rem)] max-w-sm bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 text-sm">
        <CheckCircle2 className="h-4 w-4 text-[#4ADE80] shrink-0" />
        <span>{toastMessage}</span>
      </div>
      <button
        type="button"
        onClick={onDismissToast}
        className="text-white/70 hover:text-white p-1"
        aria-label="Tutup notifikasi"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );

  if (viewMode === 'desktop') {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
        <header data-no-print="true" className="sticky top-0 z-30 bg-[#00843D] text-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('search')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-white rounded-lg py-1"
            >
              <div className="h-9 w-9 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
                <Plane className="h-5 w-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-base leading-tight tracking-tight">
                  Citilink Mobile
                </div>
                <div className="text-[11px] text-white/85 leading-tight">
                  Desktop Web · v1.1
                </div>
              </div>
            </button>

            <nav
              aria-label="Navigasi utama desktop"
              className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-xl"
            >
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-white text-[#00843D] shadow-xs'
                        : 'text-white/90 hover:bg-white/15'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                          isActive
                            ? 'bg-[#00843D] text-white'
                            : 'bg-white text-[#00843D]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <div className="hidden sm:block">{viewSwitcher}</div>
              <button
                type="button"
                onClick={() => setQaOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-medium transition-colors"
                aria-expanded={qaOpen}
                aria-label="Buka panel simulasi skenario QA"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="max-w-[130px] truncate">{currentScenarioLabel}</span>
              </button>
            </div>
          </div>
          {qaPanel}
        </header>

        {toastEl}

        <main
          data-print-shell="true"
          className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10"
        >
          {children}
        </main>

        <nav
          data-no-print="true"
          aria-label="Navigasi bawah mobile"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] shadow-[0_-2px_10px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-4 h-16 max-w-lg mx-auto">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[#00843D] bg-[#E6F4EC]/70' : 'text-[#475569]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="absolute top-1.5 right-4 min-w-[16px] h-4 px-1 rounded-full bg-[#00843D] text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  // MOBILE APP VIEW MODE (Default) — Smartphone Mockup Frame on larger screens, full viewport on phones
  return (
    <div className="min-h-screen flex flex-col bg-[#E2E8F0]/75 text-[#0F172A]">
      {/* Control Bar above Phone Frame (visible on tablet/desktop viewports) */}
      <div
        data-no-print="true"
        className="bg-[#0F172A] text-white border-b border-white/10"
      >
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-md bg-[#00843D] font-bold">v1.1</span>
            <span className="font-medium text-white/90">
              Citilink Mobile Prototype (Eksperimen B · PRD + UX Skill)
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {viewSwitcher}
            <button
              type="button"
              onClick={() => setQaOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-medium transition-colors"
              aria-expanded={qaOpen}
              aria-label="Buka panel simulasi skenario QA"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Simulasi: {currentScenarioLabel}</span>
            </button>
          </div>
        </div>
        {qaPanel}
      </div>

      {toastEl}

      {/* Centered Mobile App Frame */}
      <div className="flex-1 flex items-start justify-center sm:py-5 sm:px-4">
        <div
          data-print-shell="true"
          className="w-full sm:w-[420px] min-h-[calc(100vh-3.25rem)] sm:min-h-0 sm:h-[820px] sm:max-h-[calc(100vh-5.75rem)] bg-[#F8FAFC] sm:rounded-[36px] sm:border-[8px] sm:border-[#0F172A] sm:shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Simulated Phone Status Bar */}
          <div
            data-no-print="true"
            className="hidden sm:flex items-center justify-between px-6 py-1.5 bg-[#006B31] text-white text-[11px] font-semibold shrink-0"
          >
            <span>09:41</span>
            <div className="w-16 h-3.5 rounded-full bg-black/30" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              <Wifi className="h-3 w-3" />
              <BatteryCharging className="h-3.5 w-3.5" />
            </div>
          </div>

          {/* Mobile App Header */}
          <header
            data-no-print="true"
            className="bg-[#00843D] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0 shadow-xs"
          >
            <button
              type="button"
              onClick={() => onSelectTab('search')}
              className="flex items-center gap-2.5 text-left rounded-lg"
            >
              <div className="h-8 w-8 rounded-xl bg-white/15 flex items-center justify-center border border-white/20">
                <Plane className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm leading-tight">Citilink Mobile</div>
                <div className="text-[11px] text-white/85 leading-tight">
                  Pencarian Penerbangan PP
                </div>
              </div>
            </button>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 border border-white/20 font-medium">
              Mobile Mode
            </span>
          </header>

          {/* Scrollable App Viewport */}
          <main
            data-print-scroll="true"
            className="flex-1 overflow-y-auto px-4 py-4 pb-6"
          >
            {children}
          </main>

          {/* Bottom Navigation Bar */}
          <nav
            data-no-print="true"
            aria-label="Navigasi aplikasi mobile"
            className="bg-white border-t border-[#E2E8F0] shrink-0"
          >
            <div className="grid grid-cols-4 h-16">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                      isActive ? 'text-[#00843D] bg-[#E6F4EC]/70 font-semibold' : 'text-[#475569]'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                    {item.badge !== undefined && (
                      <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-[#00843D] text-white text-[10px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
};
