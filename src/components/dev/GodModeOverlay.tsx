import React, { useEffect, useRef, useState } from 'react';
import { domToCanvas } from 'modern-screenshot';
import html2canvas from 'html2canvas';
import { Zap, X, Undo2, Trash2, Send, Pencil, Square, Loader2, CheckCircle2, Video, Mic, RefreshCw, Volume2 } from 'lucide-react';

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

const getCaptureScale = () => Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);

export const GodModeOverlay: React.FC = () => {
  const [isGodModeEnabled] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('dev') === '1') {
        sessionStorage.setItem('app_god_mode', '1');
        return true;
      }
      if (params.get('dev') === '0') {
        sessionStorage.removeItem('app_god_mode');
        return false;
      }
      return import.meta.env.DEV || sessionStorage.getItem('app_god_mode') === '1';
    } catch {
      return import.meta.env.DEV;
    }
  });
  const [isOpen, setIsOpen] = useState(false);
  const [tool, setTool] = useState<'rect' | 'pen'>('rect');
  const [color, setColor] = useState('#ef4444');
  const [items, setItems] = useState<AnnotationItem[]>([]);
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [hasMicAudio, setHasMicAudio] = useState(true);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);
  const [hasNewDeploy, setHasNewDeploy] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const currentPointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const activeStreamsRef = useRef<MediaStream[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playDeployChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioCtxRef.current || new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const notes = [523.25, 659.25, 783.99]; // Dó5 -> Mi5 -> Sol5
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + idx * 0.11 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.11 + 0.38);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.11);
        osc.stop(ctx.currentTime + idx * 0.11 + 0.4);
      });
    } catch {
      // ignora caso navegador bloqueie áudio
    }
  };

  // Desbloqueia AudioContext no primeiro toque/clique e monitora novos deploys em segundo plano
  useEffect(() => {
    const unlockAudio = () => {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // ignora
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });

    const currentScript = document.querySelector('script[type="module"][src]')?.getAttribute('src') || '';
    if (!currentScript || !import.meta.env.PROD) {
      return () => window.removeEventListener('pointerdown', unlockAudio);
    }

    let notified = false;
    const checkDeploy = async () => {
      if (notified) return;
      try {
        const res = await fetch(`${window.location.pathname}?_deploy_chk=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const html = await res.text();
        const match = html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/i);
        const latestScript = match?.[1] || '';
        if (latestScript && latestScript !== currentScript) {
          notified = true;
          setHasNewDeploy(true);
          playDeployChime();
          window.setTimeout(() => {
            window.location.reload();
          }, 1200);
        }
      } catch {
        // ignora falha momentânea de rede
      }
    };

    const interval = window.setInterval(checkDeploy, 15000);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('pointerdown', unlockAudio);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const syncSize = () => {
      const c = canvasRef.current;
      if (!c) return;
      const dpr = getCaptureScale();
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
      c.style.width = `${window.innerWidth}px`;
      c.style.height = `${window.innerHeight}px`;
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

  const wrapTextLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    return lines.length > 0 ? lines : [text];
  };

  const drawRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    viewW: number,
    viewH: number,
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
        const maxBoxW = Math.min(340, viewW - 24);
        const lines = wrapTextLines(ctx, label, maxBoxW - 16);
        const measuredW = Math.max(...lines.map((ln) => ctx.measureText(ln).width));
        const boxW = Math.min(maxBoxW, measuredW + 16);
        const lineH = 16;
        const boxH = lines.length * lineH + 10;
        const boxX = Math.min(Math.max(8, rx + 16), viewW - boxW - 8);
        const boxY = Math.min(Math.max(8, ry - 12), viewH - boxH - 8);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 6);
        ctx.fill();

        ctx.strokeStyle = c;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        lines.forEach((ln, i) => {
          ctx.fillText(ln, boxX + 8, boxY + 5 + i * lineH);
        });
      }
    }
    ctx.restore();
  };

  const renderAnnotationsOnContext = (
    ctx: CanvasRenderingContext2D,
    list: AnnotationItem[],
    viewW: number,
    viewH: number
  ) => {
    list.forEach((it, idx) => {
      if (it.type === 'pen' && it.points) {
        drawStroke(ctx, it.points, it.color);
      } else if (it.type === 'rect' && it.x !== undefined && it.y !== undefined && it.w !== undefined && it.h !== undefined) {
        drawRect(ctx, it.x, it.y, it.w, it.h, it.color, viewW, viewH, idx + 1, it.comment);
      }
    });
  };

  const redraw = (overrideItems?: AnnotationItem[]) => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const dpr = getCaptureScale();
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    renderAnnotationsOnContext(ctx, overrideItems || items, viewW, viewH);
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
      drawRect(
        ctx,
        startPosRef.current.x,
        startPosRef.current.y,
        x - startPosRef.current.x,
        y - startPosRef.current.y,
        color,
        window.innerWidth,
        window.innerHeight
      );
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
      const viewW = window.innerWidth;
      const viewH = window.innerHeight;
      const scale = getCaptureScale();

      let baseCanvas: HTMLCanvasElement;
      try {
        baseCanvas = await domToCanvas(document.body, {
          scale,
          width: viewW,
          height: viewH,
          backgroundColor: '#f8fafc',
          features: {
            restoreScrollPosition: true,
          },
          filter: (node) => {
            if (node instanceof HTMLElement && node.getAttribute('data-godmode-ui') === 'true') {
              return false;
            }
            return true;
          },
        });
      } catch {
        baseCanvas = await html2canvas(document.documentElement, {
          scale,
          useCORS: true,
          logging: false,
          windowWidth: viewW,
          windowHeight: viewH,
          width: viewW,
          height: viewH,
          x: window.scrollX,
          y: window.scrollY,
          ignoreElements: (el) => el.getAttribute?.('data-godmode-ui') === 'true',
        });
      }

      const merged = document.createElement('canvas');
      merged.width = Math.round(viewW * scale);
      merged.height = Math.round(viewH * scale);
      const mCtx = merged.getContext('2d');
      if (mCtx) {
        mCtx.imageSmoothingEnabled = true;
        mCtx.imageSmoothingQuality = 'high';
        mCtx.drawImage(baseCanvas, 0, 0, merged.width, merged.height);
        mCtx.setTransform(scale, 0, 0, scale, 0, 0);
        renderAnnotationsOnContext(mCtx, items, viewW, viewH);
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

      // 2) Copia imagem anotada em alta resolução para área de transferência (Ctrl+V direto no chat)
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
            ? 'Ordem salva para a IA e imagem HD copiada! Pode dar Ctrl+V no chat.'
            : 'Ordem salva na pasta .godmode_orders para a IA processar!'
        );
      } else if (copiedImage) {
        setStatusMsg('Imagem HD copiada! Agora aperte Ctrl+V no chat para enviar à IA.');
      } else {
        setStatusMsg('Anotação pronta! Tire um print ou copie os comentários.');
      }
    } catch (err: any) {
      setStatusMsg('Erro ao capturar tela: ' + (err?.message || 'tente novamente'));
    } finally {
      setSending(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const cleanupRecording = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    activeStreamsRef.current.forEach((stream) => {
      stream.getTracks().forEach((track) => track.stop());
    });
    activeStreamsRef.current = [];
    mediaRecorderRef.current = null;
    setIsRecording(false);
  };

  const stopVideoRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecording();
    }
  };

  const startVideoRecording = async () => {
    setVideoNotice(null);
    setStatusMsg(null);
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: false,
      });

      let micStream: MediaStream | null = null;
      let micActive = false;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micActive = micStream.getAudioTracks().length > 0;
      } catch {
        micActive = false;
      }
      setHasMicAudio(micActive);

      const combinedTracks: MediaStreamTrack[] = [
        ...displayStream.getVideoTracks(),
        ...(micStream ? micStream.getAudioTracks() : []),
      ];
      const combinedStream = new MediaStream(combinedTracks);
      activeStreamsRef.current = micStream ? [displayStream, micStream] : [displayStream];

      const mimeCandidates = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ];
      const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

      recordedChunksRef.current = [];
      const recorder = mimeType
        ? new MediaRecorder(combinedStream, { mimeType })
        : new MediaRecorder(combinedStream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: mimeType || 'video/webm' });
        cleanupRecording();

        if (blob.size === 0) return;

        let savedLocally = false;
        try {
          const res = await fetch('/__godmode/video', {
            method: 'POST',
            headers: { 'Content-Type': 'video/webm' },
            body: blob,
          });
          savedLocally = res.ok;
        } catch {
          savedLocally = false;
        }

        if (savedLocally) {
          setVideoNotice(
            'Vídeo + voz salvo para a IA analisar! Basta enviar uma mensagem aqui no chat (ex: "analise o vídeo").'
          );
        } else {
          const now = new Date();
          const stamp = `${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`;
          const fileName = `godmode-video-${stamp}.webm`;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          setVideoNotice(
            `Vídeo baixado (${fileName})! Arraste esse arquivo para o chat para eu assistir, ouvir sua voz e alterar o app.`
          );
        }
      };

      // Se o usuário parar o compartilhamento pela barra nativa do navegador
      const videoTrack = displayStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          stopVideoRecording();
        };
      }

      mediaRecorderRef.current = recorder;
      setIsOpen(false); // Libera a tela para o usuário navegar e clicar normalmente enquanto grava
      setRecordSeconds(0);
      setIsRecording(true);
      recorder.start(500);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch (err: any) {
      cleanupRecording();
      if (err?.name !== 'AbortError' && err?.name !== 'NotAllowedError') {
        setVideoNotice('Não foi possível iniciar a gravação de vídeo: ' + (err?.message || 'verifique as permissões.'));
      }
    }
  };

  return (
    <>
      {/* Aviso Sonoro + Banner de Nova Versão no Ar */}
      {!isOpen && !isRecording && hasNewDeploy && (
        <div
          data-godmode-ui="true"
          className="fixed bottom-16 right-4 z-[200000] max-w-xs bg-emerald-700 text-white px-3.5 py-2.5 rounded-2xl border border-emerald-400 shadow-2xl flex items-center gap-2.5 text-xs animate-bounce"
        >
          <Volume2 className="w-4 h-4 text-emerald-200 shrink-0" />
          <div className="flex-1">
            <p className="font-extrabold leading-tight">Nova atualização no ar!</p>
            <p className="text-[10px] text-emerald-100">Atualizando a página automaticamente...</p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-2.5 py-1.5 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 font-black text-[11px] flex items-center gap-1 shrink-0 transition cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={() => setHasNewDeploy(false)}
            className="text-emerald-200 hover:text-white shrink-0"
            title="Fechar"
          >
            ✕
          </button>
        </div>
      )}

      {/* Toast de retorno após gravação de vídeo */}
      {!isOpen && !isRecording && videoNotice && (
        <div
          data-godmode-ui="true"
          className="fixed bottom-16 right-4 z-[200000] max-w-sm bg-slate-900/95 text-white px-3.5 py-2.5 rounded-2xl border border-emerald-500/60 shadow-2xl backdrop-blur-md flex items-start gap-2 text-xs"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span className="flex-1 leading-relaxed">{videoNotice}</span>
          <button
            type="button"
            onClick={() => setVideoNotice(null)}
            className="text-slate-400 hover:text-white shrink-0"
            title="Fechar aviso"
          >
            ✕
          </button>
        </div>
      )}

      {/* Indicador Flutuante durante Gravação de Vídeo + Voz */}
      {isRecording && (
        <div
          data-godmode-ui="true"
          className="fixed bottom-4 right-4 z-[200000] px-3.5 py-2 rounded-full bg-rose-700 text-white border border-rose-400 shadow-2xl flex items-center gap-2.5 text-xs font-extrabold"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
          <span>
            Gravando {formatTimer(recordSeconds)}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] bg-black/25 px-2 py-0.5 rounded-full">
            <Mic className="w-3 h-3" />
            <span>{hasMicAudio ? 'Voz ON' : 'Sem mic'}</span>
          </span>
          <button
            type="button"
            onClick={stopVideoRecording}
            className="px-2.5 py-1 rounded-full bg-white text-rose-700 hover:bg-rose-50 font-black text-[11px] transition"
          >
            Parar e Salvar
          </button>
        </div>
      )}

      {/* Botão Flutuante Fixo no Canto Inferior Direito (visível apenas em DEV ou ?dev=1) */}
      {isGodModeEnabled && !isOpen && !isRecording && (
        <button
          type="button"
          data-godmode-ui="true"
          onClick={() => {
            setItems([]);
            setStatusMsg(null);
            setVideoNotice(null);
            setIsOpen(true);
          }}
          className="fixed bottom-4 right-4 z-[200000] px-3.5 py-2 rounded-full bg-slate-900/90 hover:bg-slate-950 text-white border border-violet-400/60 shadow-2xl backdrop-blur-md flex items-center gap-2 text-xs font-extrabold tracking-wide transition hover:scale-105 active:scale-95"
          title="Ativar GOD MODE: riscar, comentar ou gravar vídeo com voz"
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
              onClick={startVideoRecording}
              className="px-2.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm"
              title="Gravar vídeo da tela com áudio da sua voz explicando o que alterar"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Gravar Vídeo + Voz</span>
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
