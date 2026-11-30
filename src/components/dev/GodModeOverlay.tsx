import React, { useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { Zap, X, Undo2, Trash2, Send, Pencil, Square, Loader2, CheckCircle2 } from 'lucide-react';

interface AnnotationItem {
  id: number;
  type: 'rect' | 'pen';
  color: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  points?: Array<{ x: number; y: number }>;
  comment: string;
}

const COLORS = [
  { hex: '#ef4444', label: 'Vermelho' },
  { hex: '#f59e0b', label: 'Amarelo' },
  { hex: '#3b82f6', label: 'Azul' },
  { hex: '#10b981', label: 'Verde' },
];

export const GodModeOverlay: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [tool, setTool] = useState<'rect' | 'pen'>('rect');
  const [color, setColor] = useState('#ef4444');
  const [items, setItems] = useState<AnnotationItem[]>([]);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const currentPointsRef = useRef<Array<{ x: number; y: number }>>([]);

  useEffect(() => {
    if (!isOpen) return;
    const syncSize = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      redraw();
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, [isOpen]);

  const drawStroke = (ctx: CanvasRenderingContext2D, pts: Array<{ x: number; y: number }>, c: string) => {
    if (pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
    ctx.restore();
  };

  const drawRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    num?: number,
    comment?: string
  ) => {
    ctx.save();
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.fillStyle = `${c}22`;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    if (num) {
      const rx = w >= 0 ? x : x + w;
      const ry = h >= 0 ? y : y + h;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(rx, ry, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num), rx, ry);

      if (comment && comment.trim()) {
        const label = `#${num}: ${comment.trim()}`;
        ctx.font = 'bold 12px sans-serif';
        const textW = Math.min(280, ctx.measureText(label).width);
        const boxX = Math.min(Math.max(8, rx + 16), ctx.canvas.width - textW - 24);
        const boxY = Math.max(8, ry - 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(boxX, boxY, textW + 14, 24);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, boxX + 7, boxY + 5, textW);
      }
    }
    ctx.restore();
  };

  const redraw = (overrideItems?: AnnotationItem[]) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    const list = overrideItems || items;
    list.forEach((it, idx) => {
      if (it.type === 'pen' && it.points) {
        drawStroke(ctx, it.points, it.color);
      } else if (it.type === 'rect' && it.x !== undefined && it.y !== undefined && it.w !== undefined && it.h !== undefined) {
        drawRect(ctx, it.x, it.y, it.w, it.h, it.color, idx + 1, it.comment);
      }
    });
  };

  useEffect(() => {
    if (isOpen) redraw();
  }, [items, isOpen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    const x = e.clientX;
    const y = e.clientY;
    startPosRef.current = { x, y };
    currentPointsRef.current = [{ x, y }];
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;

    const x = e.clientX;
    const y = e.clientY;
    if (tool === 'pen') {
      currentPointsRef.current.push({ x, y });
      redraw();
      drawStroke(ctx, currentPointsRef.current, color);
    } else {
      redraw();
      drawRect(ctx, startPosRef.current.x, startPosRef.current.y, x - startPosRef.current.x, y - startPosRef.current.y, color);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const x = e.clientX;
    const y = e.clientY;
    const nextId = items.length + 1;

    if (tool === 'pen' && currentPointsRef.current.length > 2) {
      setItems((prev) => [...prev, { id: nextId, type: 'pen', color, points: [...currentPointsRef.current], comment: '' }]);
    } else if (tool === 'rect') {
      const w = x - startPosRef.current.x;
      const h = y - startPosRef.current.y;
      if (Math.abs(w) > 12 && Math.abs(h) > 12) {
        setItems((prev) => [
          ...prev,
          { id: nextId, type: 'rect', color, x: startPosRef.current.x, y: startPosRef.current.y, w, h, comment: '' },
        ]);
      } else {
        redraw();
      }
    }
  };

  const handleSendOrder = async () => {
    if (items.length === 0) {
      setStatusMsg('Marque uma área ou desenhe na tela antes de enviar.');
      return;
    }
    setSending(true);
    setStatusMsg(null);
    try {
      const baseCanvas = await html2canvas(document.body, {
        useCORS: true,
        logging: false,
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,
        width: window.innerWidth,
        height: window.innerHeight,
        x: window.scrollX,
        y: window.scrollY,
        ignoreElements: (el) => el.getAttribute?.('data-godmode-ui') === 'true',
      });

      const merged = document.createElement('canvas');
      merged.width = baseCanvas.width;
      merged.height = baseCanvas.height;
      const mCtx = merged.getContext('2d');
      if (mCtx) {
        mCtx.drawImage(baseCanvas, 0, 0);
        if (canvasRef.current) {
          mCtx.drawImage(canvasRef.current, 0, 0, merged.width, merged.height);
        }
      }

      const imageDataUrl = merged.toDataURL('image/png');
      const comments = items.map((it, idx) => ({
        index: idx + 1,
        type: it.type,
        comment: it.comment,
      }));

      // 1) Tenta enviar para o servidor Vite local (Preview)
      let savedLocally = false;
      try {
        const res = await fetch('/__godmode/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: window.location.href,
            comments,
            imageDataUrl,
          }),
        });
        savedLocally = res.ok;
      } catch {
        savedLocally = false;
      }

      // 2) Copia imagem anotada para área de transferência (Ctrl+V direto no chat)
      let copiedImage = false;
      try {
        const blob = await new Promise<Blob | null>((resolve) => merged.toBlob(resolve, 'image/png'));
        if (blob && navigator.clipboard?.write) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          copiedImage = true;
        }
      } catch {
        copiedImage = false;
      }

      if (savedLocally) {
        setStatusMsg(
          copiedImage
            ? 'Ordem salva para a IA e imagem copiada! Pode dar Ctrl+V no chat.'
            : 'Ordem salva na pasta .godmode_orders para a IA processar!'
        );
      } else if (copiedImage) {
        setStatusMsg('Imagem anotada copiada! Agora aperte Ctrl+V no chat para enviar à IA.');
      } else {
        setStatusMsg('Anotação pronta! Tire um print ou copie os comentários.');
      }
    } catch (err: any) {
      setStatusMsg('Erro ao capturar tela: ' + (err?.message || 'tente novamente'));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Botão Flutuante Fixo no Canto Inferior Direito */}
      {!isOpen && (
        <button
          type="button"
          data-godmode-ui="true"
          onClick={() => {
            setItems([]);
            setStatusMsg(null);
            setIsOpen(true);
          }}
          className="fixed bottom-4 right-4 z-[200000] px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-slate-950 text-white border border-violet-400/60 shadow-2xl backdrop-blur-md flex items-center gap-2 text-xs font-extrabold tracking-wide transition hover:scale-105 active:scale-95"
          title="Ativar GOD MODE: riscar e comentar direto na tela"
        >
          <Zap className="w-4 h-4 text-violet-400 fill-violet-400" />
          <span>GOD MODE</span>
        </button>
      )}

      {/* Camada Transparente de Anotação sobre a Tela Real */}
      {isOpen && (
        <div className="fixed inset-0 z-[200001] select-none">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
          />

          {/* Barra Superior Flutuante */}
          <div
            data-godmode-ui="true"
            className="fixed top-3 left-1/2 -translate-x-1/2 z-[200002] bg-slate-900/95 text-white px-3 py-2 rounded-2xl shadow-2xl border border-slate-700 flex flex-wrap items-center gap-2 max-w-[96vw] backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-violet-300 pr-1 border-r border-slate-700">
              <Zap className="w-3.5 h-3.5 text-violet-400 fill-violet-400" />
              <span>GOD MODE</span>
            </span>

            <button
              type="button"
              onClick={() => setTool('rect')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                tool === 'rect' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span>Marcar Área</span>
            </button>

            <button
              type="button"
              onClick={() => setTool('pen')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                tool === 'pen' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Riscar</span>
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setColor(c.hex)}
                  title={c.label}
                  style={{ backgroundColor: c.hex }}
                  className={`w-4 h-4 rounded-full border-2 transition ${
                    color === c.hex ? 'border-white scale-125' : 'border-slate-600'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setItems((prev) => prev.slice(0, -1))}
              disabled={items.length === 0}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition"
              title="Desfazer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setItems([])}
              disabled={items.length === 0}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 transition"
              title="Limpar tudo"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleSendOrder}
              disabled={sending}
              className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm"
            >
              {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{sending ? 'Capturando...' : 'Enviar Ordem'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white transition"
              title="Sair do GOD MODE"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Painel Lateral Compacto de Comentários */}
          {(items.length > 0 || statusMsg) && (
            <div
              data-godmode-ui="true"
              className="fixed bottom-4 right-4 z-[200002] w-80 max-w-[92vw] max-h-[48vh] bg-slate-900/95 text-white rounded-2xl shadow-2xl border border-slate-700 flex flex-col overflow-hidden backdrop-blur-md"
            >
              <div className="px-3.5 py-2 border-b border-slate-800 text-xs font-extrabold flex items-center justify-between">
                <span>Anotações ({items.length})</span>
                <span className="text-[10px] text-slate-400">Escreva o que alterar</span>
              </div>

              <div className="p-2.5 space-y-2 overflow-y-auto flex-1">
                {items.map((it, idx) => (
                  <div key={it.id} className="bg-slate-800/90 border border-slate-700 rounded-xl p-2 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span style={{ color: it.color }}>
                        #{idx + 1} ({it.type === 'rect' ? 'Área' : 'Risco'})
                      </span>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-slate-400 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </div>
                    <input
                      type="text"
                      value={it.comment}
                      onChange={(e) => {
                        const val = e.target.value;
                        setItems((prev) => prev.map((p, i) => (i === idx ? { ...p, comment: val } : p)));
                      }}
                      placeholder="Ex: mudar cor, aumentar fonte, remover..."
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                ))}

                {statusMsg && (
                  <div className="px-2.5 py-2 rounded-xl bg-emerald-950/90 border border-emerald-700 text-emerald-200 text-[11px] font-semibold flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{statusMsg}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
