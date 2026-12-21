import { useEffect, useState } from 'react';
import { Trash2, User, X } from 'lucide-react';
import type { UserProfile } from '../../types/pdf';
import { EMPTY_USER_PROFILE } from '../../utils/storage';
import { useI18n } from '../../i18n';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileModal({ open, profile, onClose, onSave }: ProfileModalProps) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<UserProfile>(profile);

  useEffect(() => {
    if (open) setDraft({ fullName: profile.fullName ?? '' });
  }, [open, profile]);

  if (!open) return null;

  const inputCls =
    'w-full h-9 px-3 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]';
  const labelCls = 'block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('profileTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <div className="flex items-center gap-2 font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            <User className="w-4 h-4 text-[#C8282B]" aria-hidden="true" />
            {t('profileTitle')}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave({
              fullName: draft.fullName.trim(),
            });
            onClose();
          }}
        >
          <div className="p-5 space-y-4">
            <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed">
              {t('profileDesc')}
            </p>

            <div>
              <label htmlFor="prof-name" className={labelCls}>
                {t('profileFullName')}
              </label>
              <input
                id="prof-name"
                type="text"
                autoFocus
                value={draft.fullName}
                onChange={(e) => setDraft({ fullName: e.target.value })}
                placeholder={t('profileFullNamePlaceholder')}
                className={inputCls}
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-[#E4E6EB] dark:border-[#282D38] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDraft({ ...EMPTY_USER_PROFILE })}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6E7485] hover:text-[#C8282B] rounded-md"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t('clear')}
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] rounded-md"
              >
                {t('cancel')}
              </button>
              <button
                type="submit"
                className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] rounded-md"
              >
                {t('saveInfo')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
