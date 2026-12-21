import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Files, Plus, Trash2, Upload } from 'lucide-react';
import type { PdfTabDocument } from '../types/pdf';
import { mergePdfSources, parsePdfDetails } from '../utils/pdfEngine';
import { formatBytes, reorderArray } from '../utils/pdfMath';

interface CombineSource {
  id: string;
  name: string;
  bytes: Uint8Array;
  type: 'pdf' | 'image';
  pageCount: number;
  pageRange: string;
}

interface CombineViewProps {
  openTabs: PdfTabDocument[];
  onMergedOpen: (name: string, bytes: Uint8Array) => Promise<void>;
  onMergedDownload: (name: string, bytes: Uint8Array) => void;
}

export function CombineView({ openTabs, onMergedOpen, onMergedDownload }: CombineViewProps) {
  const [sources, setSources] = useState<CombineSource[]>(() =>
    openTabs.map((t) => ({
      id: `src-${t.id}`,
      name: t.name,
      bytes: t.bytes,
      type: 'pdf',
      pageCount: t.pageCount,
      pageRange: '',
    }))
  );
  const [outputName, setOutputName] = useState('Birlesik_Belge.pdf');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = async (files: FileList) => {
    setError('');
    const next: CombineSource[] = [];
    for (const file of Array.from(files)) {
      const buf = new Uint8Array(await file.arrayBuffer());
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        try {
          const parsed = await parsePdfDetails(buf, file.name);
          next.push({
            id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            bytes: buf,
            type: 'pdf',
            pageCount: parsed.pageCount,
            pageRange: '',
          });
        } catch {
          setError(`${file.name} okunamadı (parolalı veya bozuk PDF olabilir).`);
        }
      } else if (file.type.startsWith('image/')) {
        next.push({
          id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name,
          bytes: buf,
          type: 'image',
          pageCount: 1,
          pageRange: '',
        });
      }
    }
    setSources((prev) => [...prev, ...next]);
  };

  const runMerge = async (mode: 'open' | 'download') => {
    if (sources.length < 1) {
      setError('Birleştirmek için en az bir dosya ekleyin.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const merged = await mergePdfSources(sources);
      const safeName = outputName.trim().endsWith('.pdf')
        ? outputName.trim()
        : `${outputName.trim() || 'Birlesik_Belge'}.pdf`;
      if (mode === 'open') await onMergedOpen(safeName, merged);
      else onMergedDownload(safeName, merged);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Birleştirme sırasında bir hata oluştu.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto bg-[#F3F4F6] dark:bg-[#0F1115]">
      <div className="max-w-[960px] mx-auto px-6 md:px-10 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[28px] font-bold tracking-tight text-[#14161A] dark:text-[#F1F3F6]">
              Dosyaları Birleştir
            </h1>
            <p className="text-[14px] text-[#525866] dark:text-[#A6ADBB] mt-1">
              Birden fazla PDF veya görseli sıralayın, sayfa aralığı belirleyin ve tek PDF olarak oluşturun.
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="application/pdf,image/png,image/jpeg"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div className="flex items-center gap-2 shrink-0">
            {sources.length > 0 && (
              <button
                type="button"
                onClick={() => setSources([])}
                className="h-9 px-3 text-[12.5px] font-medium text-[#6E7485] dark:text-[#A6ADBB] hover:text-[#C8282B] dark:hover:text-[#FF8A8C] rounded-md whitespace-nowrap"
              >
                Listeyi Temizle
              </button>
            )}
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-9 px-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] rounded-md whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Dosya Ekle
            </button>
          </div>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
          }}
          className="border border-dashed border-[#CBD5E1] dark:border-[#3A4150] bg-white dark:bg-[#171A21] rounded-lg p-6 text-center"
        >
          <Upload className="w-5 h-5 mx-auto text-[#6E7485] mb-2" aria-hidden="true" />
          <p className="text-[13px] text-[#525866] dark:text-[#A6ADBB]">
            PDF, PNG veya JPG dosyalarını buraya sürükleyip bırakabilirsiniz.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-[13px] text-[#C8282B] dark:text-[#FF8A8C]">
            {error}
          </p>
        )}

        {/* List */}
        {sources.length > 0 && (
          <div className="bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
            {sources.map((src, idx) => (
              <div key={src.id} className="px-4 py-3 flex flex-wrap sm:flex-nowrap items-center gap-3">
                <span className="font-mono text-[12px] tabular-nums text-[#6E7485] w-6 shrink-0">
                  {idx + 1}.
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-[13.5px] text-[#14161A] dark:text-[#F1F3F6] truncate">
                    {src.name}
                  </div>
                  <div className="text-[11.5px] font-mono tabular-nums text-[#6E7485]">
                    {src.type === 'pdf' ? 'PDF' : 'Görsel'} · {src.pageCount} sayfa · {formatBytes(src.bytes.byteLength)}
                  </div>
                </div>
                {src.type === 'pdf' && (
                  <input
                    type="text"
                    value={src.pageRange}
                    onChange={(e) =>
                      setSources((prev) =>
                        prev.map((item) =>
                          item.id === src.id ? { ...item, pageRange: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Tümü (örn. 1-2)"
                    aria-label={`${src.name} sayfa aralığı`}
                    className="w-32 h-8 px-2 text-[12px] font-mono text-[#14161A] dark:text-[#F1F3F6] bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                  />
                )}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setSources((prev) => reorderArray(prev, idx, idx - 1))}
                    aria-label="Yukarı taşı"
                    className="p-1.5 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sources.length - 1}
                    onClick={() => setSources((prev) => reorderArray(prev, idx, idx + 1))}
                    aria-label="Aşağı taşı"
                    className="p-1.5 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSources((prev) => prev.filter((item) => item.id !== src.id))}
                    aria-label={`${src.name} kaldır`}
                    className="p-1.5 rounded text-[#525866] hover:text-[#C8282B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Output bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 flex-1">
            <label htmlFor="merge-out-name" className="text-[12.5px] font-medium text-[#525866] dark:text-[#A6ADBB] whitespace-nowrap">
              Çıktı adı:
            </label>
            <input
              id="merge-out-name"
              type="text"
              value={outputName}
              onChange={(e) => setOutputName(e.target.value)}
              className="flex-1 max-w-xs h-9 px-3 text-[13px] text-[#14161A] dark:text-[#F1F3F6] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy || sources.length === 0}
              onClick={() => runMerge('download')}
              className="h-9 px-4 text-[13px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#9CA3AF] rounded-md disabled:opacity-45"
            >
              Doğrudan İndir
            </button>
            <button
              type="button"
              disabled={busy || sources.length === 0}
              onClick={() => runMerge('open')}
              className="h-9 px-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] rounded-md disabled:opacity-45"
            >
              <Files className="w-4 h-4" aria-hidden="true" />
              {busy ? 'Birleştiriliyor...' : 'Birleştir ve Aç'}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
