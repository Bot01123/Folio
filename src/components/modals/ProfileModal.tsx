import { useEffect, useState } from 'react';
import { Trash2, User, X } from 'lucide-react';
import type { UserProfile } from '../../types/pdf';
import { EMPTY_USER_PROFILE } from '../../utils/storage';

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (profile: UserProfile) => void;
}

export function ProfileModal({ open, profile, onClose, onSave }: ProfileModalProps) {
  const [draft, setDraft] = useState<UserProfile>(profile);

  useEffect(() => {
    if (open) setDraft(profile);
  }, [open, profile]);

  if (!open) return null;

  const inputCls =
    'w-full h-9 px-3 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]';
  const labelCls = 'block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kullanıcı Bilgileri"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <div className="flex items-center gap-2 font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            <User className="w-4 h-4 text-[#C8282B]" aria-hidden="true" />
            Kullanıcı Bilgileri
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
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
              title: draft.title.trim(),
              company: draft.company.trim(),
              email: draft.email.trim(),
              phone: draft.phone.trim(),
              address: draft.address.trim(),
            });
            onClose();
          }}
        >
          <div className="p-5 space-y-3.5">
            <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed">
              Buraya girdiğiniz bilgiler yalnızca cihazınızda saklanır ve yeni PDF oluştururken, şablonlarda, imzalarda ve yorumlarda yazar bilgisi olarak otomatik kullanılır.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="prof-name" className={labelCls}>Ad Soyad</label>
                <input
                  id="prof-name"
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  placeholder="Adınız Soyadınız"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="prof-title" className={labelCls}>Ünvan / Görev</label>
                <input
                  id="prof-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="Örn. Proje Yöneticisi"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-company" className={labelCls}>Kurum / Firma Adı</label>
              <input
                id="prof-company"
                type="text"
                value={draft.company}
                onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                placeholder="Kurum veya şirket adınız"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="prof-email" className={labelCls}>E-Posta</label>
                <input
                  id="prof-email"
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  placeholder="ornek@alanadi.com"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className={labelCls}>Telefon</label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="+90 5xx xxx xx xx"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-address" className={labelCls}>Adres</label>
              <input
                id="prof-address"
                type="text"
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                placeholder="İlçe, Şehir"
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
              Temizle
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] rounded-md"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] rounded-md"
              >
                Bilgileri Kaydet
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
