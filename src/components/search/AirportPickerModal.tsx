import React, { useMemo, useState } from 'react';
import { MapPin, Search, X, Check } from 'lucide-react';
import { AIRPORTS } from '../../services/mockData';

interface AirportPickerModalProps {
  isOpen: boolean;
  title: string;
  selectedCode: string;
  disabledCode?: string;
  onSelect: (code: string) => void;
  onClose: () => void;
}

export const AirportPickerModal: React.FC<AirportPickerModalProps> = ({
  isOpen,
  title,
  selectedCode,
  disabledCode,
  onSelect,
  onClose,
}) => {
  const [keyword, setKeyword] = useState('');

  const filteredAirports = useMemo(() => {
    const clean = keyword.trim().toLowerCase();
    if (!clean) return AIRPORTS;
    return AIRPORTS.filter(
      (a) =>
        a.city.toLowerCase().includes(clean) ||
        a.code.toLowerCase().includes(clean) ||
        a.name.toLowerCase().includes(clean)
    );
  }, [keyword]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="airport-picker-title"
      className="fixed inset-0 z-50 bg-[#0F172A]/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 space-y-4 max-h-[85vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <h2 id="airport-picker-title" className="text-base font-bold text-[#0F172A]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemilih bandara"
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#475569]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="h-4 w-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Ketik kota atau kode bandara (mis. SUB, Bali)..."
            aria-label="Cari kota atau kode bandara"
            autoFocus
            className="w-full h-11 pl-10 pr-9 rounded-[10px] border border-[#E2E8F0] text-sm focus:border-[#00843D]"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => setKeyword('')}
              aria-label="Hapus kata kunci"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Airport List */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {filteredAirports.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm text-[#475569]">
                Kota atau bandara tidak ditemukan. Periksa ejaan Anda.
              </p>
              <button
                type="button"
                onClick={() => setKeyword('')}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#00843D] hover:bg-[#E6F4EC]"
              >
                Hapus Kata Kunci
              </button>
            </div>
          ) : (
            filteredAirports.map((airport) => {
              const isSelected = airport.code === selectedCode;
              const isDisabled = airport.code === disabledCode;
              return (
                <button
                  key={airport.code}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onSelect(airport.code);
                    setKeyword('');
                    onClose();
                  }}
                  className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    isDisabled
                      ? 'bg-[#F1F5F9] border-[#E2E8F0] opacity-50 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#E6F4EC] border-[#00843D]'
                        : 'bg-white border-[#E2E8F0] hover:border-[#00843D]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? 'bg-[#00843D] text-white'
                          : 'bg-[#F1F5F9] text-[#0F172A]'
                      }`}
                    >
                      {airport.code}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#0F172A] truncate">
                        {airport.city}
                      </div>
                      <div className="text-xs text-[#475569] truncate flex items-center gap-1">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>{airport.name}</span>
                      </div>
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-[#00843D] shrink-0" />}
                  {isDisabled && (
                    <span className="text-[11px] font-medium text-[#64748B] shrink-0">
                      Sudah dipilih
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
