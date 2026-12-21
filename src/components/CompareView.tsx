import { useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, GitCompareArrows, Upload, X } from 'lucide-react';
import type { PdfTabDocument } from '../types/pdf';
import { parsePdfDetails } from '../utils/pdfEngine';
import { diffTextLines } from '../utils/pdfMath';

interface CompareDoc {
  name: string;
  pageCount: number;
  pagesText: string[];
}

interface CompareViewProps {
  openTabs: PdfTabDocument[];
}

export function CompareView({ openTabs }: CompareViewProps) {
  const [leftDoc, setLeftDoc] = useState<CompareDoc | null>(() =>
    openTabs[0]
      ? {
          name: openTabs[0].name,
          pageCount: openTabs[0].pageCount,
          pagesText: openTabs[0].pages.map((p) => p.text),
        }
      : null
  );
  const [rightDoc, setRightDoc] = useState<CompareDoc | null>(() =>
    openTabs[1]
      ? {
          name: openTabs[1].name,
          pageCount: openTabs[1].pageCount,
          pagesText: openTabs[1].pages.map((p) => p.text),
        }
      : null
  );
  const [error, setError] = useState('');
  const leftInputRef = useRef<HTMLInputElement | null>(null);
  const rightInputRef = useRef<HTMLInputElement | null>(null);

  const loadSide = async (side: 'left' | 'right', file: File) => {
    setError('');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const parsed = await parsePdfDetails(buf, file.name);
      const data: CompareDoc = {
        name: file.name,
        pageCount: parsed.pageCount,
        pagesText: parsed.pages.map((p) => p.text),
      };
      if (side === 'left') setLeftDoc(data);
      else setRightDoc(data);
    } catch {
      setError(`${file.name} okunamadı.`);
    }
  };

  const diffResult = useMemo(() => {
    if (!leftDoc || !rightDoc) return null;
    const lines = diffTextLines(leftDoc.pagesText.join('\n'), rightDoc.pagesText.join('\n'));
    return {
      lines,
      added: lines.filter((l) => l.type === 'added').length,
      removed: lines.filter((l) => l.type === 'removed').length,
      same: lines.filter((l) => l.type === 'same').length,
    };
  }, [leftDoc, rightDoc]);

  return (
    <main className="flex-1 overflow-y-auto bg-[#F3F4F6] dark:bg-[#0F1115]">
      <div className="max-w-[1120px] mx-auto px-6 md:px-10 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[28px] font-bold tracking-tight text-[#14161A] dark:text-[#F1F3F6]">
              Dosyaları Karşılaştır
            </h1>
            <p className="text-[14px] text-[#525866] dark:text-[#A6ADBB] mt-1">
              İki PDF sürümünü seçerek sayfa sayısı ve metin bazındaki ekleme/çıkarma farklarını inceleyin.
            </p>
          </div>
          {(leftDoc || rightDoc) && (
            <button
              type="button"
              onClick={() => {
                const prevLeft = leftDoc;
                setLeftDoc(rightDoc);
                setRightDoc(prevLeft);
              }}
              className="h-9 px-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] rounded-md whitespace-nowrap self-start sm:self-auto"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              Sürümleri Değiştir
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            [
              ['left', 'Eski Sürüm (Referans)', leftDoc, leftInputRef],
              ['right', 'Yeni Sürüm (Karşılaştırılan)', rightDoc, rightInputRef],
            ] as const
          ).map(([side, heading, data, ref]) => (
            <div
              key={side}
              className="bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-[12px] font-medium text-[#6E7485] dark:text-[#7E8696]">
                  {heading}
                </div>
                {data && (
                  <button
                    type="button"
                    onClick={() => (side === 'left' ? setLeftDoc(null) : setRightDoc(null))}
                    aria-label={`${heading} temizle`}
                    className="p-1 text-[#6E7485] hover:text-[#C8282B] rounded"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              {data ? (
                <div className="space-y-1">
                  <div className="font-semibold text-[15px] text-[#14161A] dark:text-white truncate">
                    {data.name}
                  </div>
                  <div className="text-[12px] font-mono tabular-nums text-[#6E7485]">
                    {data.pageCount} sayfa
                  </div>
                </div>
              ) : (
                <p className="text-[13px] text-[#6E7485]">Belge seçilmedi.</p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <input
                  ref={ref}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) loadSide(side, f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => ref.current?.click()}
                  className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-[#F3F4F6] dark:bg-[#1E222B] hover:bg-[#E5E7EB] dark:hover:bg-[#282D38] rounded-md"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  PDF Seç
                </button>
                {openTabs.map((t) => (
                  <button
                    key={`${side}-${t.id}`}
                    type="button"
                    onClick={() => {
                      const d: CompareDoc = {
                        name: t.name,
                        pageCount: t.pageCount,
                        pagesText: t.pages.map((p) => p.text),
                      };
                      if (side === 'left') setLeftDoc(d);
                      else setRightDoc(d);
                    }}
                    className="h-8 px-2.5 text-[11.5px] text-[#525866] dark:text-[#A6ADBB] border border-[#E4E6EB] dark:border-[#282D38] rounded-md hover:border-[#C8282B] hover:text-[#14161A] dark:hover:text-white truncate max-w-[180px]"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {error && <p role="alert" className="text-[13px] text-[#C8282B]">{error}</p>}

        {diffResult ? (
          <div className="bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-lg overflow-hidden">
            <div className="px-5 py-3 border-b border-[#E4E6EB] dark:border-[#282D38] flex flex-wrap items-center justify-between gap-2 text-[12.5px] font-mono tabular-nums">
              <div className="flex items-center gap-2 font-sans font-semibold text-[#14161A] dark:text-white">
                <GitCompareArrows className="w-4 h-4 text-[#C8282B]" aria-hidden="true" />
                Karşılaştırma Raporu
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[#16A34A]">+{diffResult.added} eklenen</span>
                <span className="text-[#C8282B]">−{diffResult.removed} çıkarılan</span>
                <span className="text-[#6E7485]">{diffResult.same} aynı</span>
              </div>
            </div>

            <div className="divide-y divide-[#E4E6EB]/60 dark:divide-[#282D38]/70 font-mono text-[12px] max-h-[540px] overflow-y-auto">
              {diffResult.lines.length === 0 ? (
                <p className="p-6 text-center text-[#6E7485] font-sans">
                  Karşılaştırılacak metin bulunamadı.
                </p>
              ) : (
                diffResult.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`px-4 py-1.5 flex gap-3 leading-relaxed ${
                      line.type === 'added'
                        ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/15 text-[#14532D] dark:text-[#86EFAC]'
                        : line.type === 'removed'
                          ? 'bg-[#FEF2F2] dark:bg-[#C8282B]/15 text-[#7F1D1D] dark:text-[#FCA5A5]'
                          : 'text-[#374151] dark:text-[#CBD5E1]'
                    }`}
                  >
                    <span className="w-5 shrink-0 select-none text-center font-bold">
                      {line.type === 'added' ? '+' : line.type === 'removed' ? '−' : ' '}
                    </span>
                    <span className="whitespace-pre-wrap break-words flex-1">{line.text}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-[13.5px] text-[#6E7485]">
            Fark raporunu görmek için hem eski hem yeni sürüm PDF dosyasını seçin.
          </div>
        )}
      </div>
    </main>
  );
}
