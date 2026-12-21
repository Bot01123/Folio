import {
  FilePlus2,
  Files,
  FolderOpen,
  GitCompareArrows,
  LayoutGrid,
  PenTool,
  Upload,
  User,
} from 'lucide-react';
import type { RecentDocEntry, UserProfile, WorkspaceView } from '../types/pdf';
import { TEMPLATE_DOC_LIST } from '../utils/samplePdfs';
import { formatBytes, formatDateTr } from '../utils/pdfMath';

interface HomeViewProps {
  userProfile: UserProfile;
  onOpenProfile: () => void;
  recents: RecentDocEntry[];
  onOpenFileClick: () => void;
  onOpenTemplate: (templateId: string) => void;
  onOpenCreateModal: () => void;
  onNavigateView: (view: WorkspaceView) => void;
  onOpenFillSign: () => void;
  onFileDropped: (files: FileList) => void;
}

export function HomeView({
  userProfile,
  onOpenProfile,
  recents,
  onOpenFileClick,
  onOpenTemplate,
  onOpenCreateModal,
  onNavigateView,
  onOpenFillSign,
  onFileDropped,
}: HomeViewProps) {
  const hasProfile = Boolean(userProfile.fullName || userProfile.company || userProfile.email);

  return (
    <main className="flex-1 overflow-y-auto bg-[#F3F4F6] dark:bg-[#0F1115]">
      <div className="max-w-[1160px] mx-auto px-6 md:px-10 py-10 md:py-12 space-y-12">
        {/* Hero / Quick Actions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h1 className="font-display text-[32px] md:text-[38px] font-bold tracking-tight text-[#14161A] dark:text-[#F1F3F6] leading-[1.12] [text-wrap:balance]">
                {userProfile.fullName
                  ? `Hoş geldiniz, ${userProfile.fullName}.`
                  : 'Belgelerinizi masaüstü hassasiyetinde düzenleyin, imzalayın ve yönetin.'}
              </h1>
              <p className="text-[15px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed max-w-[60ch]">
                PDF görüntüleme, metin ve görsel düzenleme, AcroForm oluşturma, kalıcı sansürleme, dosya birleştirme, karşılaştırma ve baskı öncesi denetim — tamamı cihazınızda çevrimdışı çalışır.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenFileClick}
                className="h-10 px-5 inline-flex items-center gap-2 text-[13.5px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] dark:hover:bg-[#C8282B] rounded-md transition-colors whitespace-nowrap"
              >
                <FolderOpen className="w-4 h-4" aria-hidden="true" />
                PDF Aç
              </button>
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="h-10 px-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#9CA3AF] rounded-md transition-colors whitespace-nowrap"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                Yeni PDF Oluştur
              </button>
              <button
                type="button"
                onClick={onOpenProfile}
                className="h-10 px-4 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#525866] dark:text-[#A6ADBB] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#9CA3AF] hover:text-[#14161A] dark:hover:text-white rounded-md transition-colors whitespace-nowrap"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                {hasProfile ? 'Bilgilerimi Düzenle' : 'Kullanıcı Bilgilerim'}
              </button>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.length) onFileDropped(e.dataTransfer.files);
            }}
            className="lg:col-span-5 bg-white dark:bg-[#171A21] border border-dashed border-[#CBD5E1] dark:border-[#3A4150] rounded-lg p-7 flex flex-col items-center justify-center text-center gap-3"
          >
            <div className="w-11 h-11 rounded-md bg-[#FDF2F2] dark:bg-[#E04346]/15 text-[#C8282B] dark:text-[#FF8A8C] flex items-center justify-center">
              <Upload className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-[14.5px] text-[#14161A] dark:text-white">
                PDF veya görsel bırakın
              </div>
              <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696]">
                Dosyalarınız cihazınızda işlenir, sunucuya yüklenmez.
              </p>
            </div>
          </div>
        </section>

        {/* Quick workflows row */}
        <section className="space-y-4">
          <h2 className="font-display text-[17px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
            Hızlı İş Akışları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Sayfaları Düzenle',
                desc: 'Sırala, döndür, çoğalt, böl ve ayıkla.',
                icon: LayoutGrid,
                onClick: () => onNavigateView('organize'),
              },
              {
                title: 'Doldur ve İmzala',
                desc: 'İmza çiz, kaydet ve forma yerleştir.',
                icon: PenTool,
                onClick: onOpenFillSign,
              },
              {
                title: 'Dosyaları Birleştir',
                desc: 'Çoklu PDF ve görselleri tek belgede topla.',
                icon: Files,
                onClick: () => onNavigateView('combine'),
              },
              {
                title: 'Dosyaları Karşılaştır',
                desc: 'İki sürüm arasındaki metin farklarını bul.',
                icon: GitCompareArrows,
                onClick: () => onNavigateView('compare'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.onClick}
                  className="text-left p-5 bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] dark:hover:border-[#E04346] rounded-lg transition-colors flex flex-col gap-3"
                >
                  <Icon className="w-5 h-5 text-[#C8282B] dark:text-[#E04346]" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-[14px] text-[#14161A] dark:text-[#F1F3F6]">
                      {item.title}
                    </div>
                    <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] mt-1 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* User-Driven Templates (no fake hardcoded names/numbers!) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
                Boş Şablonlardan Başla
              </h2>
              <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] mt-0.5">
                {hasProfile
                  ? `Kayıtlı bilgileriniz şablonlara otomatik aktarılır (${[userProfile.fullName, userProfile.company].filter(Boolean).join(' · ')}).`
                  : 'İsterseniz Kullanıcı Bilgilerim bölümünden ad, kurum ve iletişim bilgilerinizi girerek şablonları otomatik doldurabilirsiniz.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('tools')}
              className="text-[13px] font-medium text-[#C8282B] dark:text-[#FF8A8C] hover:underline whitespace-nowrap shrink-0"
            >
              Tüm araçları incele
            </button>
          </div>
          <div className="bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
            {TEMPLATE_DOC_LIST.map((tpl) => (
              <div
                key={tpl.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFAFB] dark:hover:bg-[#1E222B]/60 transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[14px] text-[#14161A] dark:text-[#F1F3F6] truncate">
                    {tpl.title}
                  </div>
                  <div className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] mt-0.5 flex flex-wrap items-center gap-x-2">
                    <span className="font-mono">{tpl.fileName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.subtitle}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTemplate(tpl.id)}
                  className="h-8 px-4 text-[12.5px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-[#F3F4F6] hover:bg-[#E5E7EB] dark:bg-[#1E222B] dark:hover:bg-[#2F3542] rounded-md whitespace-nowrap shrink-0 transition-colors"
                >
                  Şablonu Aç
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Recent documents (real user files only!) */}
        <section className="space-y-4">
          <h2 className="font-display text-[17px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
            Son Açılan Belgeler
          </h2>
          {recents.length === 0 ? (
            <div className="bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg px-6 py-8 text-center">
              <p className="text-[13.5px] text-[#6E7485] dark:text-[#7E8696]">
                Henüz açılmış veya oluşturulmuş bir belgeniz yok. Bilgisayarınızdan bir PDF açtığınızda veya yeni bir belge oluşturduğunuzda burada listelenir.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#E4E6EB] dark:border-[#282D38] text-[12px] text-[#6E7485] dark:text-[#7E8696]">
                  <tr>
                    <th className="py-2.5 px-5 font-medium">Dosya Adı</th>
                    <th className="py-2.5 px-4 font-medium">Yazar</th>
                    <th className="py-2.5 px-4 font-medium text-right">Sayfa</th>
                    <th className="py-2.5 px-4 font-medium text-right">Boyut</th>
                    <th className="py-2.5 px-5 font-medium text-right">Tarih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
                  {recents.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => (r.sampleId ? onOpenTemplate(r.sampleId) : onOpenFileClick())}
                      className="hover:bg-[#FAFAFB] dark:hover:bg-[#1E222B]/60 cursor-pointer"
                    >
                      <td className="py-2.5 px-5 font-medium text-[#14161A] dark:text-[#F1F3F6]">
                        {r.name}
                      </td>
                      <td className="py-2.5 px-4 text-[#525866] dark:text-[#A6ADBB]">
                        {r.author || '—'}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-right text-[#525866] dark:text-[#A6ADBB]">
                        {r.pageCount}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-right text-[#525866] dark:text-[#A6ADBB]">
                        {formatBytes(r.sizeBytes)}
                      </td>
                      <td className="py-2.5 px-5 font-mono tabular-nums text-right text-[#6E7485] dark:text-[#7E8696]">
                        {formatDateTr(r.lastOpened)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
