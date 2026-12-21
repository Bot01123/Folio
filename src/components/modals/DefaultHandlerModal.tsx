import { useState } from 'react';
import { CheckCircle2, FileText, Laptop, X } from 'lucide-react';
import type { DefaultHandlerStatus } from '../../types/pdf';
import {
  detectDesktopRuntime,
  getRuntimeLabel,
  requestDefaultPdfHandler,
} from '../../utils/desktopIntegration';

interface DefaultHandlerModalProps {
  open: boolean;
  status: DefaultHandlerStatus;
  onDecision: (nextStatus: DefaultHandlerStatus, feedback: string) => void;
  onClose: () => void;
}

export function DefaultHandlerModal({
  open,
  status,
  onDecision,
  onClose,
}: DefaultHandlerModalProps) {
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const runtime = detectDesktopRuntime();
  const runtimeLabel = getRuntimeLabel(runtime);
  const isNativeDesktop = runtime === 'tauri' || runtime === 'electron';

  const handleAllow = async () => {
    setBusy(true);
    try {
      const result = await requestDefaultPdfHandler();
      if (result.osRegistered) {
        onDecision(
          'granted',
          'Folio varsayılan PDF açıcı olarak ayarlandı. Artık PDF dosyalarına çift tıkladığınızda Folio ile açılır.',
        );
      } else if (runtime === 'pwa-file-handler') {
        onDecision(
          'granted',
          'Folio tercihiniz kaydedildi. Uygulamayı masaüstüne kurduğunuzda çift tıklanan PDF dosyaları Folio ile açılır.',
        );
      } else {
        onDecision(
          'granted',
          'Tercihiniz kaydedildi. Finder çift tıklama ilişkilendirmesi macOS masaüstü paketinde otomatik etkinleşir.',
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Varsayılan PDF Açıcı İzni"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#FDF2F2] dark:bg-[#E04346]/15 border border-[#FECACA] dark:border-[#E04346]/30 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#14161A] dark:text-white leading-snug">
                Folio varsayılan PDF açıcı olsun mu?
              </h2>
              <p className="text-[12px] text-[#6E7485] dark:text-[#7E8696] mt-0.5">
                macOS dosya ilişkilendirme izni
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pb-5 space-y-4 text-[13px] text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
          <p>
            İzin verdiğinizde bilgisayarınızdaki herhangi bir <span className="font-mono font-medium text-[#14161A] dark:text-white">.pdf</span> dosyasına çift tıkladığınızda belge doğrudan{' '}
            <strong className="font-semibold text-[#14161A] dark:text-white">Folio</strong> içinde açılır. Bu tercihi istediğiniz zaman{' '}
            <strong className="font-medium">Ayarlar</strong> bölümünden değiştirebilirsiniz.
          </p>

          <div className="p-3 rounded-lg bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] space-y-2 text-[12px]">
            <div className="flex items-center gap-2 font-medium text-[#14161A] dark:text-white">
              <Laptop className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C] shrink-0" aria-hidden="true" />
              <span>{runtimeLabel}</span>
            </div>
            <p className="text-[#525866] dark:text-[#A6ADBB] leading-snug">
              {isNativeDesktop
                ? 'Onayladığınızda macOS sistem ayarlarına Folio varsayılan PDF işleyicisi olarak kaydedilir.'
                : 'Tarayıcı önizlemesinde bu izin tercihinizi kaydeder ve File Handling API desteğini etkinleştirir. Finder’da sistem geneli çift tıklama için macOS paket yapılandırması (Info.plist / Tauri) projeye dahil edilmiştir.'}
            </p>
            {status === 'granted' && (
              <div className="inline-flex items-center gap-1.5 text-[#16A34A] dark:text-[#4ADE80] font-medium pt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>İzin tercihiniz aktif</span>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => onDecision('dismissed', 'Varsayılan PDF açıcı seçimi şimdilik ertelendi.')}
              className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] rounded-lg transition-colors"
            >
              Şimdi Değil
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleAllow}
              className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] dark:hover:bg-[#C8282B] disabled:opacity-50 rounded-lg transition-colors"
            >
              {busy ? 'Kaydediliyor...' : "Folio'yu Varsayılan Yap"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
