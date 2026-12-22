import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Upload, X } from 'lucide-react';
import type { SavedSignature } from '../../types/pdf';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

interface SignatureModalProps {
  open: boolean;
  defaultName: string;
  onClose: () => void;
  onSave: (sig: SavedSignature) => void;
}

export function SignatureModal({ open, defaultName, onClose, onSave }: SignatureModalProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const [mode, setMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [label, setLabel] = useState('');
  const [typedName, setTypedName] = useState(defaultName);
  const [inkColor, setInkColor] = useState('#14161A');
  const [uploadDataUrl, setUploadDataUrl] = useState<string>('');
  const [hasStroke, setHasStroke] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (open) {
      setTypedName(defaultName);
      if (mode === 'draw' && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        setHasStroke(false);
      }
    }
  }, [open, mode, defaultName]);

  if (!open) return null;

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = canvasRef.current!.width / rect.width;
    const scaleY = canvasRef.current!.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    const ctx = canvasRef.current!.getContext('2d')!;
    const p = getPos(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    canvasRef.current!.setPointerCapture(e.pointerId);
    setHasStroke(true);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current!.getContext('2d')!;
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    if (!canvasRef.current) return;
    canvasRef.current.getContext('2d')?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setHasStroke(false);
  };

  const buildDataUrl = (): string | null => {
    if (mode === 'draw') {
      if (!canvasRef.current || !hasStroke) return null;
      return canvasRef.current.toDataURL('image/png');
    }
    if (mode === 'type') {
      if (!typedName.trim()) return null;
      const c = document.createElement('canvas');
      c.width = 560;
      c.height = 170;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = inkColor;
      ctx.font = '600 92px "Caveat", cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedName.trim(), c.width / 2, c.height / 2);
      return c.toDataURL('image/png');
    }
    return uploadDataUrl || null;
  };

  const handleSave = () => {
    const dataUrl = buildDataUrl();
    if (!dataUrl) return;
    onSave({
      id: `sig-${Date.now()}`,
      label: label.trim() || (mode === 'type' ? typedName.trim() : te('sigTitle')),
      kind: mode,
      dataUrl,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={te('sigTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            {te('sigTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Mode selector */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-md text-[12.5px] font-medium">
            {[
              { id: 'draw' as const, label: te('sigDraw') },
              { id: 'type' as const, label: te('sigType') },
              { id: 'upload' as const, label: te('sigUpload') },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-1.5 rounded transition-colors ${
                  mode === m.id
                    ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                    : 'text-[#6E7485]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[180px]">
              <label htmlFor="sig-label" className="block text-[11.5px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                {te('sigLabel')}
              </label>
              <input
                id="sig-label"
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={te('sigLabel')}
                className="w-full h-8 px-2.5 text-[12.5px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
            </div>
            {mode !== 'upload' && (
              <div>
                <span className="block text-[11.5px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1">
                  {te('sigInk')}
                </span>
                <div className="flex items-center gap-2">
                  {['#14161A', '#1E3A8A', '#1D4ED8'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setInkColor(c)}
                      aria-label={`${te('sigInk')} ${c}`}
                      className={`w-6 h-6 rounded-full ${inkColor === c ? 'ring-2 ring-offset-2 ring-[#C8282B]' : ''}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {mode === 'draw' && (
            <div className="space-y-2">
              <div className="relative bg-white border border-[#CBD5E1] rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={180}
                  onPointerDown={handleDown}
                  onPointerMove={handleMove}
                  onPointerUp={handleUp}
                  onPointerLeave={handleUp}
                  className="w-full h-[156px] touch-none cursor-crosshair block"
                />
                <div
                  aria-hidden="true"
                  className="absolute left-8 right-8 bottom-7 border-b border-dashed border-[#CBD5E1] pointer-events-none"
                />
              </div>
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 text-[12px] text-[#525866] hover:text-[#14161A] dark:hover:text-white"
              >
                <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                {te('sigClear')}
              </button>
            </div>
          )}

          {mode === 'type' && (
            <div className="space-y-3">
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder={te('sigNamePh')}
                aria-label={te('sigNamePh')}
                className="w-full h-9 px-3 text-[13px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
              <div className="h-[132px] bg-white border border-[#CBD5E1] rounded-lg flex items-center justify-center px-4">
                <span
                  className="font-signature text-[56px] leading-none truncate"
                  style={{ color: inkColor }}
                >
                  {typedName || te('sigPreview')}
                </span>
              </div>
            </div>
          )}

          {mode === 'upload' && (
            <div className="space-y-3">
              <label className="h-[152px] border border-dashed border-[#CBD5E1] dark:border-[#3A4150] rounded-lg flex flex-col items-center justify-center gap-2 cursor-pointer bg-[#F7F8FA] dark:bg-[#0F1115]">
                {uploadDataUrl ? (
                  <img src={uploadDataUrl} alt={te('sigPreview')} className="max-h-28 object-contain" />
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-[#6E7485]" aria-hidden="true" />
                    <span className="text-[12.5px] text-[#525866] dark:text-[#A6ADBB]">
                      {te('sigUploadHint')}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => setUploadDataUrl(String(reader.result || ''));
                    reader.readAsDataURL(f);
                  }}
                />
              </label>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E4E6EB] dark:border-[#282D38] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] rounded-md"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] rounded-md"
          >
            {te('sigSaveUse')}
          </button>
        </div>
      </div>
    </div>
  );
}
