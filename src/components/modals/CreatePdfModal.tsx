import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { createBlankPdf, createTextPdf, mergePdfSources } from '../../utils/pdfEngine';

interface CreatePdfModalProps {
  open: boolean;
  defaultAuthor: string;
  onClose: () => void;
  onCreated: (name: string, bytes: Uint8Array) => Promise<void>;
}

export function CreatePdfModal({ open, defaultAuthor, onClose, onCreated }: CreatePdfModalProps) {
  const [mode, setMode] = useState<'blank' | 'text' | 'images'>('blank');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(defaultAuthor);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Legal' | 'A3'>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pageCount, setPageCount] = useState(1);
  const [textBody, setTextBody] = useState('');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setAuthor(defaultAuthor);
    }
  }, [open, defaultAuthor]);

  if (!open) return null;

  const handleCreate = async () => {
    setBusy(true);
    try {
      const cleanTitle = title.trim().replace(/\.pdf$/i, '') || 'Yeni_Belge';
      const fileName = `${cleanTitle}.pdf`;
      let bytes: Uint8Array;
      if (mode === 'blank') {
        bytes = await createBlankPdf({ pageSize, orientation, pageCount, title: cleanTitle, author: author.trim() || undefined });
      } else if (mode === 'text') {
        bytes = await createTextPdf(cleanTitle, textBody, author.trim() || undefined);
      } else {
        if (selectedImages.length === 0) return;
        const sources = await Promise.all(
          selectedImages.map(async (f) => ({
            name: f.name,
            bytes: new Uint8Array(await f.arrayBuffer()),
            type: 'image' as const,
          }))
        );
        bytes = await mergePdfSources(sources);
      }
      await onCreated(fileName, bytes);
      setTitle('');
      setTextBody('');
      setSelectedImages([]);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Yeni PDF Oluştur"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="w-full max-w-[500px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden">
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            Yeni PDF Oluştur
          </h2>
          <button type="button" onClick={onClose} aria-label="Kapat" className="p-1 text-[#6E7485]">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-[13px]">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-md font-medium text-[12.5px]">
            {[
              { id: 'blank' as const, label: 'Boş PDF' },
              { id: 'text' as const, label: 'Metinden' },
              { id: 'images' as const, label: 'Görsellerden' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-1.5 rounded ${
                  mode === m.id
                    ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                    : 'text-[#6E7485]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="create-title" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                Belge Adı
              </label>
              <input
                id="create-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Teklif_Belgesi"
                className="w-full h-9 px-3 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
            </div>
            <div>
              <label htmlFor="create-author" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                Yazar (İsteğe bağlı)
              </label>
              <input
                id="create-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Profilinizden alınır"
                className="w-full h-9 px-3 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
            </div>
          </div>

          {mode === 'blank' && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="create-size" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                  Boyut
                </label>
                <select
                  id="create-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as 'A4' | 'Letter' | 'Legal' | 'A3')}
                  className="w-full h-9 px-2 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                >
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="Legal">Legal</option>
                  <option value="A3">A3</option>
                </select>
              </div>
              <div>
                <label htmlFor="create-orient" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                  Yön
                </label>
                <select
                  id="create-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                  className="w-full h-9 px-2 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                >
                  <option value="portrait">Dikey</option>
                  <option value="landscape">Yatay</option>
                </select>
              </div>
              <div>
                <label htmlFor="create-count" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                  Sayfa
                </label>
                <input
                  id="create-count"
                  type="number"
                  min={1}
                  max={50}
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                  className="w-full h-9 px-2.5 font-mono bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                />
              </div>
            </div>
          )}

          {mode === 'text' && (
            <div>
              <label htmlFor="create-body" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                Metin İçeriği
              </label>
              <textarea
                id="create-body"
                rows={7}
                value={textBody}
                onChange={(e) => setTextBody(e.target.value)}
                placeholder="PDF olarak kaydetmek istediğiniz metni buraya yazın veya yapıştırın..."
                className="w-full p-3 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md leading-relaxed"
              />
            </div>
          )}

          {mode === 'images' && (
            <label className="flex flex-col items-center justify-center gap-2 p-8 border border-dashed border-[#CBD5E1] dark:border-[#3A4150] rounded-lg cursor-pointer bg-[#F7F8FA] dark:bg-[#0F1115] text-center">
              <Upload className="w-5 h-5 text-[#6E7485]" aria-hidden="true" />
              <span className="text-[12.5px] text-[#525866] dark:text-[#A6ADBB]">
                {selectedImages.length > 0
                  ? `${selectedImages.length} görsel seçildi`
                  : 'Bir veya daha fazla PNG / JPG görseli seçin'}
              </span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => setSelectedImages(Array.from(e.target.files || []))}
              />
            </label>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E4E6EB] dark:border-[#282D38] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] rounded-md"
          >
            Vazgeç
          </button>
          <button
            type="button"
            disabled={busy || (mode === 'images' && selectedImages.length === 0)}
            onClick={handleCreate}
            className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] disabled:opacity-45 rounded-md"
          >
            {busy ? 'Oluşturuluyor...' : 'Oluştur ve Aç'}
          </button>
        </div>
      </div>
    </div>
  );
}
