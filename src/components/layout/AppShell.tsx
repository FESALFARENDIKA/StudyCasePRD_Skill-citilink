import React, { useState } from 'react';
import {
  Plane,
  TicketPercent,
  Headphones,
  SlidersHorizontal,
  X,
  CheckCircle2,
} from 'lucide-react';
import type { ActiveTab, SimulationScenario } from '../../types/flight';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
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
  scenario,
  onChangeScenario,
  toastMessage,
  onDismissToast,
  children,
}) => {
  const [qaOpen, setQaOpen] = useState(false);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'search', label: 'Cari Tiket', icon: <Plane className="h-5 w-5" /> },
    { id: 'promo', label: 'Promo', icon: <TicketPercent className="h-5 w-5" /> },
    { id: 'help', label: 'Bantuan', icon: <Headphones className="h-5 w-5" /> },
  ];

  const currentScenarioLabel =
    SCENARIO_OPTIONS.find((s) => s.value === scenario)?.label ?? 'Normal';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#00843D] text-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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
                Pencarian Penerbangan PP
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi utama"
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
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-white text-[#00843D] shadow-xs'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* QA Scenario Simulator Toggle */}
          <button
            type="button"
            onClick={() => setQaOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-medium transition-colors"
            aria-expanded={qaOpen}
            aria-label="Buka panel simulasi skenario QA"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Simulasi:</span>
            <span className="max-w-[110px] sm:max-w-[150px] truncate">{currentScenarioLabel}</span>
          </button>
        </div>

        {/* Collapsible QA Simulation Bar */}
        {qaOpen && (
          <div className="bg-[#005226] border-t border-white/15 text-white">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3">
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
        )}
      </header>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-50 w-[calc(100%-2rem)] max-w-sm bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3"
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
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 md:pb-10">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] shadow-[0_-2px_10px_rgba(15,23,42,0.06)]"
      >
        <div className="grid grid-cols-3 h-16 max-w-lg mx-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                  isActive ? 'text-[#00843D] bg-[#E6F4EC]/70' : 'text-[#475569]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
