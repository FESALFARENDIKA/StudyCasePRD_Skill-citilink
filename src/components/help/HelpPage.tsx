import React, { useState } from 'react';
import {
  Headphones,
  Clock,
  ChevronDown,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Send,
} from 'lucide-react';
import type { LastFailureContext } from '../../types/flight';
import { TROUBLESHOOTING_GUIDES } from '../../services/mockData';

interface HelpPageProps {
  lastFailure: LastFailureContext | null;
}

export const HelpPage: React.FC<HelpPageProps> = ({ lastFailure }) => {
  const [openGuideId, setOpenGuideId] = useState<string | null>(TROUBLESHOOTING_GUIDES[0].id);
  const [chatStarted, setChatStarted] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<{ sender: 'cs' | 'user'; text: string }[]>([]);

  const handleStartChat = () => {
    setChatStarted(true);
    if (messages.length === 0) {
      const initialMsgs: { sender: 'cs' | 'user'; text: string }[] = [
        {
          sender: 'cs',
          text: 'Halo! Anda terhubung dengan layanan bantuan Citilink Mobile. Estimasi balasan agen saat ini sekitar 5–10 menit.',
        },
      ];
      if (lastFailure) {
        initialMsgs.push({
          sender: 'user',
          text: `[Konteks otomatis] Saya mengalami kendala pencarian pada ${lastFailure.querySummary}: ${lastFailure.message}`,
        });
      }
      setMessages(initialMsgs);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text },
      {
        sender: 'cs',
        text: 'Terima kasih, pesan Anda telah diterima antrean CS (estimasi balasan 5–10 menit). Sembari menunggu, Anda dapat mencoba tombol "Coba Lagi" atau memeriksa panduan mandiri di halaman ini.',
      },
    ]);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          Pusat Bantuan & Customer Service
        </h1>
        <p className="text-sm text-[#475569] mt-1">
          Temukan solusi cepat untuk kendala pencarian atau hubungi Customer Service dengan
          informasi estimasi waktu respons yang jelas.
        </p>
      </div>

      {/* Automatic Failure Context Card */}
      {lastFailure && (
        <div className="bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-xl p-4 flex items-start gap-3 text-sm text-[#92400E]">
          <AlertCircle className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Konteks Kendala Pencarian Terakhir Tersimpan</div>
            <p className="text-xs mt-1">
              Rute & Tanggal: <strong>{lastFailure.querySummary}</strong> · Kendala:{' '}
              {lastFailure.message}
            </p>
            <p className="text-xs mt-1 opacity-90">
              Ringkasan ini akan otomatis dilampirkan saat Anda memulai chat CS.
            </p>
          </div>
        </div>
      )}

      {/* CS Status & Estimated Response Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#E6F4EC] text-[#00843D] flex items-center justify-center shrink-0">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#0F172A]">
                  Customer Service Citilink
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#14532D]">
                  <CheckCircle2 className="h-3 w-3" />
                  Online
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-1 inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>
                  Estimasi waktu respons saat ini: <strong>5–10 menit</strong>
                </span>
              </p>
            </div>
          </div>

          {!chatStarted && (
            <button
              type="button"
              onClick={handleStartChat}
              className="h-11 px-5 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Mulai Chat dengan CS</span>
            </button>
          )}
        </div>

        {/* Simulated CS Chat Preview */}
        {chatStarted && (
          <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
                      m.sender === 'user'
                        ? 'bg-[#00843D] text-white'
                        : 'bg-[#F1F5F9] text-[#0F172A]'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Tulis pertanyaan Anda untuk CS..."
                aria-label="Tulis pesan untuk Customer Service"
                className="flex-1 h-11 px-3.5 rounded-[10px] border border-[#E2E8F0] text-sm focus:border-[#00843D]"
              />
              <button
                type="submit"
                aria-label="Kirim pesan ke CS"
                className="h-11 px-4 rounded-[10px] bg-[#00843D] hover:bg-[#006B31] text-white font-semibold inline-flex items-center gap-1.5 text-sm"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Kirim</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Self-Service Troubleshooting Accordion */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">
          Panduan Mandiri Kendala Pencarian
        </h2>
        <div className="divide-y divide-[#E2E8F0]">
          {TROUBLESHOOTING_GUIDES.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <div key={guide.id} className="py-3 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setOpenGuideId(isOpen ? null : guide.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#0F172A] hover:text-[#00843D]"
                >
                  <span>{guide.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#475569] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed">{guide.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
