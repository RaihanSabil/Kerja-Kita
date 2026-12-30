'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Move, Check, RotateCcw } from 'lucide-react';

interface PhotoCropperModalProps {
  isOpen: boolean;
  imageSrc: string;
  initialShape?: 'circle' | 'square' | 'rounded';
  onClose: () => void;
  onConfirm: (croppedDataUrl: string) => void;
}

export default function PhotoCropperModal({
  isOpen,
  imageSrc,
  initialShape = 'circle',
  onClose,
  onConfirm,
}: PhotoCropperModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imgLoaded, setImgLoaded] = useState(false);

  const CANVAS_SIZE = 280;

  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    setImgLoaded(false);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  useEffect(() => {
    if (!imgLoaded || !imgRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    const baseScale = Math.max(CANVAS_SIZE / img.width, CANVAS_SIZE / img.height);
    const drawW = img.width * baseScale * zoom;
    const drawH = img.height * baseScale * zoom;
    const drawX = (CANVAS_SIZE - drawW) / 2 + offsetX;
    const drawY = (CANVAS_SIZE - drawH) / 2 + offsetY;

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, [imgLoaded, zoom, offsetX, offsetY]);

  if (!isOpen) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offsetX, y: e.clientY - offsetY });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffsetX(e.clientX - dragStart.x);
    setOffsetY(e.clientY - dragStart.y);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleApply = () => {
    if (!imgRef.current) return;
    const outSize = 360;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const ctx = outCanvas.getContext('2d');
    if (!ctx) return;

    const img = imgRef.current;
    const ratio = outSize / CANVAS_SIZE;
    const baseScale = Math.max(CANVAS_SIZE / img.width, CANVAS_SIZE / img.height);
    const drawW = img.width * baseScale * zoom * ratio;
    const drawH = img.height * baseScale * zoom * ratio;
    const drawX = (outSize - drawW) / 2 + offsetX * ratio;
    const drawY = (outSize - drawH) / 2 + offsetY * ratio;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outSize, outSize);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    onConfirm(outCanvas.toDataURL('image/jpeg', 0.9));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Sesuaikan Bingkai Foto</h3>
            <p className="text-xs text-slate-500">
              Geser posisi foto & atur zoom agar wajah pas di tengah bingkai.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Viewport Crop */}
        <div className="flex flex-col items-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="relative h-[280px] w-[280px] cursor-grab overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 select-none active:cursor-grabbing"
          >
            <canvas ref={canvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} className="block" />

            {/* Frame Overlay Guide */}
            <div
              className={`pointer-events-none absolute inset-0 border-2 border-indigo-500 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] ${
                initialShape === 'circle'
                  ? 'rounded-full'
                  : initialShape === 'rounded'
                  ? 'rounded-3xl'
                  : 'rounded-none'
              }`}
            />

            <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-medium text-white">
              <Move className="h-3 w-3" /> Seret foto untuk memposisikan
            </div>
          </div>

          {/* Zoom & Reset Controls */}
          <div className="mt-4 flex w-full items-center gap-3">
            <ZoomOut className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="range"
              min={0.8}
              max={2.8}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <ZoomIn className="h-4 w-4 shrink-0 text-slate-400" />
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffsetX(0);
                setOffsetY(0);
              }}
              title="Reset Posisi"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Check className="h-3.5 w-3.5" /> Terapkan Foto
          </button>
        </div>
      </div>
    </div>
  );
}
