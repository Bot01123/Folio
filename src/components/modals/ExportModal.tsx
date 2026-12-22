import { useState } from 'react';
import { Download, Lock, X } from 'lucide-react';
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
import { encryptPdfBytes } from '../../utils/pdfSecurity';
import { validateEncryptPassword } from '../../utils/pdfFonts';
import { downloadBlob, downloadBytes } from '../../utils/storage';
import { formatBytes } from '../../utils/pdfMath';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

interface ExportModalProps {
  open: boolean;
  doc: PdfTabDocument | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function ExportModal({ open, doc, onClose, onSuccess }: ExportModalProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const [format, setFormat] = useState<'pdf' | 'pdf-flat' | 'pdf-gray' | 'png' | 'jpg' | 'txt' | 'md' | 'html' | 'json'>('pdf');
  const [imgScale, setImgScale] = useState(2);
  const [pdfPassword, setPdfPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open || !doc) return null;

  const baseName = doc.name.replace(/\.pdf$/i, '');
  const isPdfFormat = format === 'pdf' || format === 'pdf-flat' || format === 'pdf-gray';

  const handleExport = async () => {
    setPwdError('');
    const trimmedPwd = pdfPassword.trim();
    if (isPdfFormat && trimmedPwd && !validateEncryptPassword(trimmedPwd)) {
      setPwdError(te('encErrShort'));
      return;
    }

    setBusy(true);
    try {
      if (isPdfFormat) {
        let bytes: Uint8Array;
        let outName = `${baseName}_edited.pdf`;
        if (format === 'pdf') {
          bytes = await exportModifiedPdf(doc);
        } else if (format === 'pdf-flat') {
          bytes = await rasterizePdf(doc, { scale: 1.7, jpegQuality: 0.88 });
          outName = `${baseName}_flat.pdf`;
        } else {
          bytes = await rasterizePdf(doc, { scale: 1.5, jpegQuality: 0.82, grayscale: true });
          outName = `${baseName}_grayscale.pdf`;
        }

        if (trimmedPwd) {
          bytes = await encryptPdfBytes(bytes, { userPassword: trimmedPwd });
          outName = outName.replace(/\.pdf$/i, '_encrypted.pdf');
          downloadBytes(bytes, outName);
          onSuccess(`${te('encDoneDownload')} (${formatBytes(bytes.byteLength)})`);
        } else {
          downloadBytes(bytes, outName);
          onSuccess(`${outName} (${formatBytes(bytes.byteLength)})`);
        }
        setPdfPassword('');
      } else if (format === 'png' || format === 'jpg') {
        const baked = await exportModifiedPdf(doc, { flattenAll: true });
        for (let i = 0; i < doc.pageCount; i++) {
          const dataUrl = await renderPageToImageDataUrl(baked, i, format === 'jpg' ? 'jpeg' : 'png', imgScale);
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `${baseName}_p${i + 1}.${format}`;
          a.click();
        }
        onSuccess(`${doc.pageCount} × ${format.toUpperCase()}`);
      } else if (format === 'txt') {
        downloadBlob(new Blob([exportDocumentAsText(doc)], { type: 'text/plain;charset=utf-8' }), `${baseName}.txt`);
        onSuccess(`${baseName}.txt`);
      } else if (format === 'md') {
        downloadBlob(new Blob([exportDocumentAsMarkdown(doc)], { type: 'text/markdown;charset=utf-8' }), `${baseName}.md`);
        onSuccess(`${baseName}.md`);
      } else if (format === 'html') {
        downloadBlob(new Blob([exportDocumentAsHtml(doc)], { type: 'text/html;charset=utf-8' }), `${baseName}.html`);
        onSuccess(`${baseName}.html`);
      } else if (format === 'json') {
        downloadBlob(new Blob([exportDocumentAsJson(doc)], { type: 'application/json;charset=utf-8' }), `${baseName}.json`);
        onSuccess(`${baseName}.json`);
      }
      onClose();
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  };

  const options: Array<{ id: typeof format; title: string; desc: string }> = [
    { id: 'pdf', title: te('expPdfTitle'), desc: te('expPdfDesc') },
    { id: 'pdf-flat', title: te('expFlatTitle'), desc: te('expFlatDesc') },
    { id: 'pdf-gray', title: te('expGrayTitle'), desc: te('expGrayDesc') },
    { id: 'png', title: te('expPngTitle'), desc: te('expPngDesc') },
    { id: 'jpg', title: te('expJpgTitle'), desc: te('expJpgDesc') },
    { id: 'txt', title: te('expTxtTitle'), desc: te('expTxtDesc') },
    { id: 'md', title: te('expMdTitle'), desc: te('expMdDesc') },
    { id: 'html', title: te('expHtmlTitle'), desc: te('expHtmlDesc') },
    { id: 'json', title: te('expJsonTitle'), desc: te('expJsonDesc') },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={te('expTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            {te('expTitle')}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('close')} className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[68vh] overflow-y-auto">
          <div className="text-[12px] font-mono tabular-nums text-[#6E7485]">
            {te('expMeta', {
              name: doc.name,
              pages: doc.pageCount,
              annots: doc.annotations.length,
              fields: doc.formFields.length,
            })}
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

          {isPdfFormat && (
            <div className="p-3.5 rounded-lg bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] space-y-1.5">
              <label
                htmlFor="export-pdf-pwd"
                className="flex items-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-[#F1F3F6]"
              >
                <Lock className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
                {te('encOptionalPwd')}
              </label>
              <input
                id="export-pdf-pwd"
                type="password"
                value={pdfPassword}
                onChange={(e) => {
                  setPdfPassword(e.target.value);
                  if (pwdError) setPwdError('');
                }}
                placeholder={te('encUserPwdPh')}
                className="w-full h-9 px-3 text-[13px] bg-white dark:bg-[#171A21] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
              <p className="text-[11px] text-[#6E7485] dark:text-[#7E8696]">{te('encOptionalHint')}</p>
              {pwdError && <p className="text-[11.5px] text-[#C8282B] dark:text-[#FF8A8C]">{pwdError}</p>}
            </div>
          )}

          {(format === 'png' || format === 'jpg') && (
            <div>
              <label htmlFor="export-scale" className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                {te('expScale')}
              </label>
              <select
                id="export-scale"
                value={imgScale}
                onChange={(e) => setImgScale(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              >
                <option value={1}>{te('expScale1')}</option>
                <option value={2}>{te('expScale2')}</option>
                <option value={3}>{te('expScale3')}</option>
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
            {t('cancel')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleExport}
            className="h-9 px-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] disabled:opacity-45 rounded-md"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {busy ? te('expBtnBusy') : te('expBtnDownload')}
          </button>
        </div>
      </div>
    </div>
  );
}
