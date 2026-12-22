import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

interface PasswordModalProps {
  open: boolean;
  fileName: string;
  error?: string;
  onClose: () => void;
  onSubmit: (password: string) => void;
}

export function PasswordModal({ open, fileName, error, onClose, onSubmit }: PasswordModalProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const [password, setPassword] = useState('');

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={te('pwdTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[400px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <div className="flex items-center gap-2 font-display text-[15px] font-semibold text-[#14161A] dark:text-white">
            <Lock className="w-4 h-4 text-[#C8282B]" aria-hidden="true" />
            {te('pwdTitle')}
          </div>
          <button type="button" onClick={onClose} aria-label={t('close')} className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(password);
          }}
          className="p-5 space-y-4"
        >
          <p className="text-[13px] text-[#525866] dark:text-[#A6ADBB]">
            {te('pwdPrompt', { name: fileName })}
          </p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={te('pwdPh')}
            autoFocus
            className="w-full h-9 px-3 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
          />
          {error && <p className="text-[12px] text-[#C8282B] dark:text-[#FF8A8C]">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="h-9 px-4 text-[13px] text-[#525866] dark:text-[#A6ADBB] rounded-md">
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] rounded-md"
            >
              {te('pwdUnlock')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
