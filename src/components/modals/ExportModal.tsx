import { useState } from 'react';
import { Download, X } from 'lucide-react';
import type { PdfTabDocument } from '../../types/pdf';
import {
  exportDocumentAsHtml,
  exportDocumentAsJson,
  exportDocumentAsMarkdown,
  exportDocumentAsText,
  exportModifiedPdf,
  rasterizePdf,
  renderPageToImageDataUrl,
} from '../../utils/pdfEngine';
import { downloadBlob, downloadBytes } from '../../utils/storage';
import { formatBytes } from '../../utils/pdfMath';

interface ExportModalProps {
  open: boolean;
  doc: PdfTabDocument | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function ExportModal({ open, doc, onClose, onSuccess }: ExportModalProps) {
  const [format, setFormat] = useState<'pdf' | 'pdf-flat' | 'pdf-gray' | 'png' | 'jpg' | 'txt' | 'md' | 'html' | 'json'>('pdf');
  const [imgScale, setImgScale] = useState(2);
  const [busy, setBusy] = useState(false);

  if (!open || !doc) return null;

  const baseName = doc.name.replace(/\.pdf$/i, '');

  const handleExport = async () => {
    setBusy(true);
    try {
      if (format === 'pdf') {
        const bytes = await exportModifiedPdf(doc);
        downloadBytes(bytes, `${baseName}_duzenlendi.pdf`);
        onSuccess(`PDF kaydedildi (${formatBytes(bytes.byteLength)}).`);
      } else if (format === 'pdf-flat') {
        const bytes = await rasterizePdf(doc, { scale: 1.7, jpegQuality: 0.88 });
        downloadBytes(bytes, `${baseName}_duzlestirilmis.pdf`);
        onSuccess(`Düzleştirilmiş PDF indirildi (${formatBytes(bytes.byteLength)}).`);
      } else if (format === 'pdf-gray') {
        const bytes = await rasterizePdf(doc, { scale: 1.5, jpegQuality: 0.82, grayscale: true });
        downloadBytes(bytes, `${baseName}_gri_baski.pdf`);
        onSuccess(`Gri tonlama baskı PDF indirildi (${formatBytes(bytes.byteLength)}).`);
      } else if (format === 'png' || format === 'jpg') {
        const baked = await exportModifiedPdf(doc, { flattenAll: true });
        for (let i = 0; i < doc.pageCount; i++) {
          const dataUrl = await renderPageToImageDataUrl(baked, i, format === 'jpg' ? 'jpeg' : 'png', imgScale);
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `${baseName}_sayfa_${i + 1}.${format}`;
          a.click();
        }
        onSuccess(`${doc.pageCount} sayfa ${format.toUpperCase()} olarak indirildi.`);
      } else if (format === 'txt') {
        downloadBlob(new Blob([exportDocumentAsText(doc)], { type: 'text/plain;charset=utf-8' }), `${baseName}.txt`);
        onSuccess('Düz metin (.txt) indirildi.');
      } else if (format === 'md') {
        downloadBlob(new Blob([exportDocumentAsMarkdown(doc)], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`);
        onSuccess('Markdown (.md) indirildi.');
      } else if (format === 'html') {
        downloadBlob(new Blob([exportDocumentAsHtml(doc)], { type: 'text/html;charset=utf-8' }), `${baseName}.html`);
        onSuccess('HTML belgesi indirildi.');
      } else if (format === 'json') {
        downloadBlob(new Blob([exportDocumentAsJson(doc)], { type: 'application/json;charset=utf-8' }), `${baseName}.json`);
        onSuccess('Yapılandırılmış JSON indirildi.');
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const options: Array<{ id: typeof format; title: string; desc: string }> = [
    { id: 'pdf', title: 'Düzenlenebilir PDF (Önerilen)', desc: 'Tüm metin, imza, filigran, Bates ve AcroForm alanlarını gömer.' },
    { id: 'pdf-flat', title: 'Düzleştirilmiş PDF (Arşiv / Baskı)', desc: 'Tüm katmanları ve sansürleri kalıcı görüntü katmanına işler.' },
    { id: 'pdf-gray', title: 'Gri Tonlama PDF (Baskı)', desc: 'Siyah-beyaz baskı için optimize edilmiş PDF çıktısı.' },
    { id: 'png', title: 'PNG Görseller', desc: 'Her sayfayı kayıpsız yüksek çözünürlüklü PNG olarak indirir.' },
    { id: 'jpg', title: 'JPG Görseller', desc: 'Her sayfayı kompakt JPG görseli olarak indirir.' },
    { id: 'txt', title: 'Düz Metin (.txt)', desc: 'PDF içindeki tüm aranabilir metni ayıklar.' },
    { id: 'md', title: 'Markdown (.md)', desc: 'Başlık ve sayfa ayrımlarıyla Markdown belgesi.' },
    { id: 'html', title: 'Web Sayfası (.html)', desc: 'Tarayıcıda okunabilir biçimlendirilmiş HTML.' },
    { id: 'json', title: 'Veri ve Formlar (.json)', desc: 'Üstveri, açıklamalar, form verisi ve sayfa metinleri.' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="PDF Kaydet ve Dışa Aktar"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div className="w-full max-w-[540px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden">
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            Dışa Aktar ve Kaydet
          </h2>
          <button type="button" onClick={onClose} aria-label="Kapat" className="p-1 text-[#6E7485]">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="text-[12px] font-mono tabular-nums text-[#6E7485]">
            {doc.name} · {doc.pageCount} sayfa · {doc.annotations.length} açıklama · {doc.formFields.length} form alanı
          </div>

          <div className="divide-y divide-[#E4E6EB] dark:divide-[#282D38] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg overflow-hidden">
            {options.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-start gap-3 px-4 py-2.5 cursor-pointer transition-colors ${
                  format === opt.id ? 'bg-[#FDF2F2] dark:bg-[#E04346]/12' : 'hover:bg-[#FAFAFB] dark:hover:bg-[#1E222B]'
                }`}
              >
                <input
                  type="radio"
                  name="export-format"
                  checked={format === opt.id}
                  onChange={() => setFormat(opt.id)}
                  className="mt-1 accent-[#C8282B]"
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
                    {opt.title}
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696]">{opt.desc}</div>
                </div>
              </label>
            ))}
          </div>

          {(format === 'png' || format === 'jpg') && (
            <div>
              <label htmlFor="export-scale" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                Çözünürlük Ölçeği
              </label>
              <select
                id="export-scale"
                value={imgScale}
                onChange={(e) => setImgScale(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              >
                <option value={1}>1× (Standart ekran)</option>
                <option value={2}>2× (Retina / Yüksek)</option>
                <option value={3}>3× (Baskı kalitesi)</option>
              </select>
            </div>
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
            disabled={busy}
            onClick={handleExport}
            className="h-9 px-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] disabled:opacity-45 rounded-md"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {busy ? 'Hazırlanıyor...' : 'İndir'}
          </button>
        </div>
      </div>
    </div>
  );
}
