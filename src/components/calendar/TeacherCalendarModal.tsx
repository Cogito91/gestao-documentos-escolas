import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  FileText,
  GraduationCap,
  Clock,
  Send,
  Trash2,
  Tag,
  Filter,
  Pencil,
  Eraser,
  Plus,
  Sparkles,
  Check,
  Palette,
  Users,
  BookOpen,
  ZoomIn,
  ZoomOut,
  Hand,
} from 'lucide-react';
import { DocumentCategory, SchoolEvent } from '../../types/database.types';
import { teacherCalendarService } from '../../services/teacherCalendarService';

interface TeacherCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingCategories: DocumentCategory[];
  schoolEvents: SchoolEvent[];
  onOpenUploadForCategory?: (category: DocumentCategory) => void;
}

export const TeacherCalendarModal: React.FC<TeacherCalendarModalProps> = ({
  isOpen,
  onClose,
  pendingCategories,
  schoolEvents,
  onOpenUploadForCategory,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'documents' | 'assessments' | 'activities' | 'events'>('all');
  const [selectedTurmaFilter, setSelectedTurmaFilter] = useState<string>('all');
  const [selectedDayEvents, setSelectedDayEvents] = useState<string | null>(null);

  // Carrega atividades e avaliações do professor salvas no localStorage
  const [savedAssessments, setSavedAssessments] = useState<any[]>([]);
  const [savedActivities, setSavedActivities] = useState<any[]>([]);
  const [savedCustomEvents, setSavedCustomEvents] = useState<any[]>([]);

  // Modal rápido de agendamento por duplo clique / clique e segura
  const [quickAddModalDate, setQuickAddModalDate] = useState<string | null>(null);
  const [dayModalTab, setDayModalTab] = useState<'view' | 'add'>('view');
  const [quickAddType, setQuickAddType] = useState<'activity' | 'assessment'>('activity');
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [quickAddTurma, setQuickAddTurma] = useState('');
  const [quickAddDetails, setQuickAddDetails] = useState('');

  // Ferramenta Canetinha / Rabiscar sobre o calendário
  const [isDrawMode, setIsDrawMode] = useState(false);
  const [drawColor, setDrawColor] = useState('#ef4444');
  const [drawSize, setDrawSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDoodle, setHasDoodle] = useState(false);
  const [isZoomSelectMode, setIsZoomSelectMode] = useState(false);
  const [isFitMonthView, setIsFitMonthView] = useState(false);
  const [fitScale, setFitScale] = useState(1);
  const [fitHeight, setFitHeight] = useState<number | null>(null);
  const [isPanMode, setIsPanMode] = useState(false);
  const [isGestureActive, setIsGestureActive] = useState(false);
  const [zoomState, setZoomState] = useState<{ scale: number; tx: number; ty: number }>({
    scale: 1,
    tx: 0,
    ty: 0,
  });
  const [zoomBox, setZoomBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const zoomViewportRef = useRef<HTMLDivElement>(null);
  const zoomDragStartRef = useRef<{ x: number; y: number } | null>(null);
  const isPinchingRef = useRef(false);
  const pinchStartRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    scale: number;
    tx: number;
    ty: number;
  } | null>(null);
  const panDragRef = useRef<{ startX: number; startY: number; tx: number; ty: number } | null>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastTapRef = useRef<{ time: number; dateStr: string } | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dayTouchStartPosRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const lastZoomGestureTimeRef = useRef<number>(0);

  const loadData = async () => {
    // 1. Carrega do cache local imediato
    const local = teacherCalendarService.getLocalData();
    setSavedAssessments(local.assessments);
    setSavedActivities(local.activities);
    setSavedCustomEvents(local.customEvents);

    // 2. Sincroniza em segundo plano com o Supabase na nuvem
    try {
      const synced = await teacherCalendarService.syncFromCloud();
      setSavedAssessments(synced.assessments);
      setSavedActivities(synced.activities);
      setSavedCustomEvents(synced.customEvents);
    } catch (err) {
      console.warn('Erro ao sincronizar calendário com a nuvem:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Carrega / redimensiona o desenho do canvas para o mês atual (2x para nitidez no zoom)
  const loadDoodleForMonth = () => {
    if (!canvasRef.current || !gridContainerRef.current) return;
    const canvas = canvasRef.current;
    const baseW = gridContainerRef.current.offsetWidth;
    const baseH = gridContainerRef.current.offsetHeight;
    if (baseW === 0 || baseH === 0) return;

    canvas.width = Math.round(baseW * 2);
    canvas.height = Math.round(baseH * 2);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const saved = localStorage.getItem(`teacher_calendar_doodle_${year}_${month}`);
    if (saved) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasDoodle(true);
      };
      img.src = saved;
    } else {
      setHasDoodle(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        loadDoodleForMonth();
      }, 70);
      return () => clearTimeout(timer);
    }
  }, [isOpen, year, month]);

  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => {
      loadDoodleForMonth();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen, year, month]);

  useEffect(() => {
    if (!isFitMonthView || !zoomViewportRef.current || !gridContainerRef.current) {
      setFitScale(1);
      setFitHeight(null);
      return;
    }
    const updateFit = () => {
      if (!zoomViewportRef.current || !gridContainerRef.current) return;
      const vpW = zoomViewportRef.current.clientWidth;
      const gridW = gridContainerRef.current.scrollWidth;
      const gridH = gridContainerRef.current.scrollHeight;
      if (vpW > 0 && gridW > 0) {
        const nextScale = Math.min(1, vpW / gridW);
        setFitScale(nextScale);
        setFitHeight(nextScale < 1 ? Math.ceil(gridH * nextScale) : null);
      }
    };
    updateFit();
    window.addEventListener('resize', updateFit);
    return () => window.removeEventListener('resize', updateFit);
  }, [isFitMonthView, isOpen, year, month]);

  const clampZoom = (scale: number, rawTx: number, rawTy: number) => {
    if (!zoomViewportRef.current || scale <= 1) {
      return { scale: 1, tx: 0, ty: 0 };
    }
    const vpRect = zoomViewportRef.current.getBoundingClientRect();
    const minTx = vpRect.width - vpRect.width * scale;
    const minTy = vpRect.height - vpRect.height * scale;
    return {
      scale,
      tx: Math.max(minTx, Math.min(0, rawTx)),
      ty: Math.max(minTy, Math.min(0, rawTy)),
    };
  };

  const adjustZoomStep = (delta: number) => {
    if (!zoomViewportRef.current) return;
    const vpRect = zoomViewportRef.current.getBoundingClientRect();
    const cx = vpRect.width / 2;
    const cy = vpRect.height / 2;
    const nextScale = Math.min(4.5, Math.max(1, Number((zoomState.scale + delta).toFixed(2))));
    if (nextScale <= 1) {
      resetCalendarZoom();
      return;
    }
    const ux = (cx - zoomState.tx) / zoomState.scale;
    const uy = (cy - zoomState.ty) / zoomState.scale;
    setZoomState(clampZoom(nextScale, cx - ux * nextScale, cy - uy * nextScale));
  };

  const resetCalendarZoom = () => {
    setZoomState({ scale: 1, tx: 0, ty: 0 });
    setIsZoomSelectMode(false);
    setIsPanMode(false);
    setIsGestureActive(false);
    setZoomBox(null);
  };

  // Handlers de Seleção de Área para Zoom
  const getZoomViewportCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomViewportRef.current) return { x: 0, y: 0 };
    const rect = zoomViewportRef.current.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    };
  };

  const handleZoomPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isZoomSelectMode) return;
    e.preventDefault();
    const pos = getZoomViewportCoords(e);
    zoomDragStartRef.current = pos;
    setZoomBox({ x: pos.x, y: pos.y, w: 0, h: 0 });
  };

  const handleZoomPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isZoomSelectMode || !zoomDragStartRef.current) return;
    const pos = getZoomViewportCoords(e);
    setZoomBox({
      x: zoomDragStartRef.current.x,
      y: zoomDragStartRef.current.y,
      w: pos.x - zoomDragStartRef.current.x,
      h: pos.y - zoomDragStartRef.current.y,
    });
  };

  const handleZoomPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isZoomSelectMode || !zoomDragStartRef.current || !zoomViewportRef.current) return;
    const vpRect = zoomViewportRef.current.getBoundingClientRect();
    const vpW = vpRect.width;
    const vpH = vpRect.height;
    const pos = getZoomViewportCoords(e);
    const start = zoomDragStartRef.current;
    zoomDragStartRef.current = null;

    const rawX = Math.min(start.x, pos.x);
    const rawY = Math.min(start.y, pos.y);
    const rawW = Math.abs(pos.x - start.x);
    const rawH = Math.abs(pos.y - start.y);

    // Converte o ponto central selecionado para coordenadas não-escaladas da grade
    const isTap = rawW < 16 && rawH < 16;
    const selCenterX = isTap ? pos.x : rawX + rawW / 2;
    const selCenterY = isTap ? pos.y : rawY + rawH / 2;

    const unscaledCenterX = (selCenterX - zoomState.tx) / zoomState.scale;
    const unscaledCenterY = (selCenterY - zoomState.ty) / zoomState.scale;

    let nextScale = 2.8;
    if (!isTap) {
      const unscaledW = rawW / zoomState.scale;
      const unscaledH = rawH / zoomState.scale;
      nextScale = Math.min(4, Math.max(1.8, Math.min(vpW / Math.max(40, unscaledW), vpH / Math.max(40, unscaledH))));
    }

    const rawTx = vpW / 2 - unscaledCenterX * nextScale;
    const rawTy = vpH / 2 - unscaledCenterY * nextScale;
    const minTx = vpW - vpW * nextScale;
    const minTy = vpH - vpH * nextScale;

    setZoomState({
      scale: nextScale,
      tx: Math.max(minTx, Math.min(0, rawTx)),
      ty: Math.max(minTy, Math.min(0, rawTy)),
    });
    setZoomBox(null);
    setIsZoomSelectMode(false);
    lastZoomGestureTimeRef.current = Date.now();
  };

  // Handlers da Canetinha (com mapeamento exato em qualquer nível de zoom)
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    if ('touches' in e && e.touches.length > 0) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    } else if ('changedTouches' in e && e.changedTouches.length > 0) {
      return {
        x: (e.changedTouches[0].clientX - rect.left) * scaleX,
        y: (e.changedTouches[0].clientY - rect.top) * scaleY,
      };
    }
    const mouseEvt = e as React.MouseEvent;
    return {
      x: (mouseEvt.clientX - rect.left) * scaleX,
      y: (mouseEvt.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawMode || isZoomSelectMode || !canvasRef.current) return;
    if ('touches' in e && e.cancelable) e.preventDefault();

    // Dois dedos: ativa pinça (zoom) + movimentação (pan) a qualquer momento
    if ('touches' in e && e.touches.length >= 2 && zoomViewportRef.current) {
      isDrawingRef.current = false;
      panDragRef.current = null;
      isPinchingRef.current = true;
      setIsGestureActive(true);
      const vpRect = zoomViewportRef.current.getBoundingClientRect();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      pinchStartRef.current = {
        dist: Math.max(1, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY)),
        midX: (t0.clientX + t1.clientX) / 2 - vpRect.left,
        midY: (t0.clientY + t1.clientY) / 2 - vpRect.top,
        scale: zoomState.scale,
        tx: zoomState.tx,
        ty: zoomState.ty,
      };
      return;
    }

    // Modo Mover (1 dedo ou mouse quando ampliado)
    if (isPanMode && zoomState.scale > 1) {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      panDragRef.current = { startX: clientX, startY: clientY, tx: zoomState.tx, ty: zoomState.ty };
      setIsGestureActive(true);
      return;
    }

    isDrawingRef.current = true;
    const { x, y } = getCanvasCoords(e);
    lastPosRef.current = { x, y };

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = drawSize * 10;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = (drawSize * 2) / Math.sqrt(zoomState.scale);
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasDoodle(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawMode || isZoomSelectMode || !canvasRef.current) return;
    if ('touches' in e && e.cancelable) e.preventDefault();

    // Movimento de pinça e arraste com 2 dedos
    if (isPinchingRef.current && 'touches' in e && e.touches.length >= 2 && pinchStartRef.current && zoomViewportRef.current) {
      const vpRect = zoomViewportRef.current.getBoundingClientRect();
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.max(1, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
      const midX = (t0.clientX + t1.clientX) / 2 - vpRect.left;
      const midY = (t0.clientY + t1.clientY) / 2 - vpRect.top;

      const start = pinchStartRef.current;
      const nextScale = Math.min(4.5, Math.max(1, start.scale * (dist / start.dist)));
      const ux = (start.midX - start.tx) / start.scale;
      const uy = (start.midY - start.ty) / start.scale;
      const rawTx = midX - ux * nextScale;
      const rawTy = midY - uy * nextScale;
      setZoomState(clampZoom(nextScale, rawTx, rawTy));
      return;
    }

    // Movimento de arraste no modo Mover
    if (panDragRef.current) {
      const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
      const dx = clientX - panDragRef.current.startX;
      const dy = clientY - panDragRef.current.startY;
      setZoomState(clampZoom(zoomState.scale, panDragRef.current.tx + dx, panDragRef.current.ty + dy));
      return;
    }

    if (!isDrawingRef.current) return;
    const { x, y } = getCanvasCoords(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPosRef.current = { x, y };
  };

  const stopDrawing = (e?: React.MouseEvent | React.TouchEvent) => {
    if (isPinchingRef.current) {
      if (!e || !('touches' in e) || e.touches.length < 2) {
        isPinchingRef.current = false;
        pinchStartRef.current = null;
        setIsGestureActive(false);
        lastZoomGestureTimeRef.current = Date.now();
      }
      return;
    }
    if (panDragRef.current) {
      panDragRef.current = null;
      setIsGestureActive(false);
      lastZoomGestureTimeRef.current = Date.now();
      return;
    }
    if (!isDrawingRef.current || !canvasRef.current) return;
    isDrawingRef.current = false;
    try {
      const data = canvasRef.current.toDataURL();
      localStorage.setItem(`teacher_calendar_doodle_${year}_${month}`, data);
      setHasDoodle(true);
    } catch (err) {
      console.warn('Erro ao salvar doodle:', err);
    }
  };

  const handleClearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    localStorage.removeItem(`teacher_calendar_doodle_${year}_${month}`);
    setHasDoodle(false);
  };

  // Handlers de Duplo Clique, Duplo Toque e Clique & Segura (Long Press)
  const handleDayDoubleClick = (dateStr: string, forceTab?: 'view' | 'add') => {
    setIsDrawMode(false);
    const hasItems = (itemsByDate[dateStr] || []).length > 0;
    setDayModalTab(forceTab || (hasItems ? 'view' : 'add'));
    setQuickAddModalDate(dateStr);
    setQuickAddType('activity');
    setQuickAddTitle('');
    setQuickAddTurma(
      selectedTurmaFilter !== 'all' && selectedTurmaFilter !== 'today_classes' ? selectedTurmaFilter : ''
    );
    setQuickAddDetails('');
  };

  const isZoomOrDrawBlocked = () =>
    isDrawMode ||
    isZoomSelectMode ||
    zoomState.scale > 1 ||
    isPinchingRef.current ||
    Date.now() - lastZoomGestureTimeRef.current < 450;

  const handleDayMouseDownOrTouchStart = (e: React.MouseEvent | React.TouchEvent, dateStr: string) => {
    if ('touches' in e && e.touches.length > 1) {
      dayTouchStartPosRef.current = { x: 0, y: 0, moved: true };
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      lastTapRef.current = null;
      return;
    }
    if (isZoomOrDrawBlocked()) return;
    const x = 'touches' in e && e.touches.length > 0 ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const y = 'touches' in e && e.touches.length > 0 ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    dayTouchStartPosRef.current = { x, y, moved: false };
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      if (dayTouchStartPosRef.current && !dayTouchStartPosRef.current.moved && !isZoomOrDrawBlocked()) {
        handleDayDoubleClick(dateStr);
      }
    }, 450); // 450ms = Long Press
  };

  const handleDayTouchOrMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e && e.touches.length > 1) {
      if (dayTouchStartPosRef.current) dayTouchStartPosRef.current.moved = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      lastTapRef.current = null;
      return;
    }
    if (!dayTouchStartPosRef.current || dayTouchStartPosRef.current.moved) return;
    const x = 'touches' in e && e.touches.length > 0 ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const y = 'touches' in e && e.touches.length > 0 ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    if (Math.hypot(x - dayTouchStartPosRef.current.x, y - dayTouchStartPosRef.current.y) > 8) {
      dayTouchStartPosRef.current.moved = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      lastTapRef.current = null;
    }
  };

  const handleDayMouseUpOrTouchEnd = (dateStr: string) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (isZoomOrDrawBlocked() || dayTouchStartPosRef.current?.moved) return;
    const now = Date.now();
    if (lastTapRef.current && now - lastTapRef.current.time < 350 && lastTapRef.current.dateStr === dateStr) {
      handleDayDoubleClick(dateStr);
      lastTapRef.current = null;
    } else {
      lastTapRef.current = { time: now, dateStr };
    }
  };

  const handleSaveQuickItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddModalDate || !quickAddTitle.trim()) return;

    if (quickAddType === 'activity') {
      const list = JSON.parse(localStorage.getItem('teacher_scheduled_activities') || '[]');
      list.push({
        id: 'custom-' + Date.now().toString(),
        title: quickAddTitle.trim(),
        turma: quickAddTurma.trim() || undefined,
        details: quickAddDetails.trim() || undefined,
        dueDate: quickAddModalDate,
      });
      localStorage.setItem('teacher_scheduled_activities', JSON.stringify(list));
    } else {
      const list = JSON.parse(localStorage.getItem('teacher_scheduled_assessments') || '[]');
      list.push({
        id: 'custom-' + Date.now().toString(),
        title: quickAddTitle.trim(),
        turma: quickAddTurma.trim() || undefined,
        details: quickAddDetails.trim() || undefined,
        date: quickAddModalDate,
      });
      localStorage.setItem('teacher_scheduled_assessments', JSON.stringify(list));
    }

    // Persiste e sincroniza com o Supabase na nuvem
    teacherCalendarService.saveToCloud(teacherCalendarService.getLocalData());

    loadData();
    setSelectedDayEvents(quickAddModalDate);
    setQuickAddModalDate(null);
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDayEvents(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDayEvents(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDayEvents(null);
  };

  // Normalização de todos os itens do calendário
  const allCalendarItems = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      date: string; // YYYY-MM-DD
      type: 'document' | 'assessment' | 'activity' | 'event';
      details?: string;
      turma?: string;
      meta?: any;
    }> = [];

    // 1. Prazos de Documentação que ainda está faltando
    pendingCategories.forEach((cat) => {
      let dStr = cat.deadline_date;
      if (!dStr && cat.deadline_month && cat.deadline_day) {
        const m = String(cat.deadline_month).padStart(2, '0');
        const d = String(cat.deadline_day).padStart(2, '0');
        dStr = `${year}-${m}-${d}`;
      }
      if (dStr) {
        // Normaliza para formato YYYY-MM-DD se vier ISO completo
        const cleanDate = dStr.split('T')[0];
        items.push({
          id: `doc-${cat.id}`,
          title: `Prazo: ${cat.name}`,
          date: cleanDate,
          type: 'document',
          details: `Documento pendente do ${cat.bimestre || 'bimestre'}.`,
          turma: (cat as any).turma,
          meta: cat,
        });
      }
    });

    // 2. Avaliações criadas a partir da Matriz Curricular
    savedAssessments.forEach((ass) => {
      if (ass.date) {
        const cleanDate = ass.date.split('T')[0];
        items.push({
          id: `ass-${ass.id}`,
          title: `Avaliação: ${ass.title}`,
          date: cleanDate,
          type: 'assessment',
          details: `Turma: ${ass.turma} • ${ass.objects?.length || 0} objeto(s) vinculados.`,
          turma: ass.turma,
          meta: ass,
        });
      }
    });

    // 3. Atividades programadas a partir da Matriz Curricular
    savedActivities.forEach((act) => {
      if (act.dueDate) {
        const cleanDate = act.dueDate.split('T')[0];
        items.push({
          id: `act-${act.id}`,
          title: `Atividade: ${act.title}`,
          date: cleanDate,
          type: 'activity',
          details: `Turma: ${act.turma} • ${act.objects?.length || 0} objeto(s) vinculados.`,
          turma: act.turma,
          meta: act,
        });
      }
    });

    // 4. Eventos Oficiais da Escola (Reuniões, Conselhos, Feriados)
    schoolEvents.forEach((ev) => {
      if (ev.event_date) {
        const cleanDate = ev.event_date.split('T')[0];
        items.push({
          id: `ev-${ev.id}`,
          title: ev.title,
          date: cleanDate,
          type: 'event',
          details: ev.description || 'Evento oficial da escola',
          meta: ev,
        });
      }
    });

    // 5. Eventos e Lembretes Customizados Criados no Calendário
    savedCustomEvents.forEach((ev) => {
      if (ev.event_date) {
        const cleanDate = ev.event_date.split('T')[0];
        items.push({
          id: ev.id,
          title: ev.title,
          date: cleanDate,
          type: 'event',
          details: ev.details || (ev.turma ? `Turma: ${ev.turma}` : 'Evento / Lembrete'),
          turma: ev.turma,
          meta: ev,
        });
      }
    });

    return items;
  }, [pendingCategories, savedAssessments, savedActivities, savedCustomEvents, schoolEvents, year]);

  const todayStr = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  // Coleta turmas disponíveis no sistema
  const availableTurmas = useMemo(() => {
    const set = new Set<string>();
    allCalendarItems.forEach((item) => {
      if (item.turma && item.turma.trim()) {
        set.add(item.turma.trim());
      }
    });
    // Se ainda não houver nenhuma cadastrada, sugere opções padrão
    ['9º Ano A', '9º Ano B', '8º Ano A', '8º Ano B', '7º Ano A', '6º Ano A'].forEach((t) => set.add(t));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [allCalendarItems]);

  // Turmas com aula/agendamento no dia de hoje
  const todaysTurmas = useMemo(() => {
    const set = new Set<string>();
    allCalendarItems.forEach((item) => {
      if (item.date === todayStr && item.turma && item.turma.trim()) {
        set.add(item.turma.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [allCalendarItems, todayStr]);

  // Filtra itens conforme categoria e turma selecionada
  const filteredItems = useMemo(() => {
    let result = allCalendarItems;

    // 1. Filtro por tipo/categoria
    if (selectedFilter === 'documents') result = result.filter(i => i.type === 'document');
    else if (selectedFilter === 'assessments') result = result.filter(i => i.type === 'assessment');
    else if (selectedFilter === 'activities') result = result.filter(i => i.type === 'activity');
    else if (selectedFilter === 'events') result = result.filter(i => i.type === 'event');

    // 2. Filtro por Turma
    if (selectedTurmaFilter === 'today_classes') {
      result = result.filter(i => i.date === todayStr && i.turma);
    } else if (selectedTurmaFilter !== 'all') {
      const target = selectedTurmaFilter.toLowerCase().trim();
      result = result.filter(i => {
        if (!i.turma) return false;
        const itemTurma = i.turma.toLowerCase().trim();
        return itemTurma === target || itemTurma.includes(target) || target.includes(itemTurma);
      });
    }

    return result;
  }, [allCalendarItems, selectedFilter, selectedTurmaFilter, todayStr]);

  // Mapa de itens por data (YYYY-MM-DD)
  const itemsByDate = useMemo(() => {
    const map: Record<string, typeof filteredItems> = {};
    filteredItems.forEach((item) => {
      if (!map[item.date]) map[item.date] = [];
      map[item.date].push(item);
    });
    return map;
  }, [filteredItems]);

  // Geração da grade do mês
  const calendarGrid = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Dom, 1 = Seg...
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days: Array<{
      dayNumber: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
    }> = [];

    const todayStr = new Date().toISOString().split('T')[0];

    // Dias do mês anterior para preencher a primeira semana
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevM = month === 0 ? 12 : month;
      const prevY = month === 0 ? year - 1 : year;
      const dStr = `${prevY}-${String(prevM).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        dayNumber: d,
        dateStr: dStr,
        isCurrentMonth: false,
        isToday: dStr === todayStr,
      });
    }

    // Dias do mês atual
    for (let i = 1; i <= daysInMonth; i++) {
      const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        dayNumber: i,
        dateStr: dStr,
        isCurrentMonth: true,
        isToday: dStr === todayStr,
      });
    }

    // Dias do próximo mês para completar a última semana (múltiplo de 7)
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextM = month === 11 ? 1 : month + 2;
      const nextY = month === 11 ? year + 1 : year;
      const dStr = `${nextY}-${String(nextM).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      days.push({
        dayNumber: i,
        dateStr: dStr,
        isCurrentMonth: false,
        isToday: dStr === todayStr,
      });
    }

    return days;
  }, [year, month]);

  const handleDeleteItem = (item: any) => {
    if (item.type === 'assessment') {
      if (!confirm('Deseja remover esta avaliação programada?')) return;
      const saved = JSON.parse(localStorage.getItem('teacher_scheduled_assessments') || '[]');
      const filtered = saved.filter((a: any) => a.id !== item.meta?.id);
      localStorage.setItem('teacher_scheduled_assessments', JSON.stringify(filtered));
      loadData();
    } else if (item.type === 'activity') {
      if (!confirm('Deseja remover esta atividade programada?')) return;
      const saved = JSON.parse(localStorage.getItem('teacher_scheduled_activities') || '[]');
      const filtered = saved.filter((a: any) => a.id !== item.meta?.id);
      localStorage.setItem('teacher_scheduled_activities', JSON.stringify(filtered));
      loadData();
    } else if (item.type === 'event' && String(item.id).startsWith('custom-')) {
      if (!confirm('Deseja remover este evento/lembrete?')) return;
      const saved = JSON.parse(localStorage.getItem('teacher_custom_events') || '[]');
      const filtered = saved.filter((e: any) => e.id !== item.id && e.id !== item.meta?.id);
      localStorage.setItem('teacher_custom_events', JSON.stringify(filtered));
      loadData();
    }

    // Sincroniza a exclusão no Supabase
    teacherCalendarService.saveToCloud(teacherCalendarService.getLocalData());
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Cabeçalho Compacto (encolhe suavemente no modo desenho) */}
        <div
          className={`bg-gradient-to-r from-sky-600 via-indigo-600 to-teal-600 text-white flex items-center justify-between gap-2 shadow-sm transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
            isDrawMode ? 'max-h-0 opacity-0 py-0 px-4 pointer-events-none' : 'max-h-[80px] opacity-100 px-4 sm:px-5 py-2.5'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1.5 bg-white/20 rounded-xl border border-white/25 text-white shrink-0">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-sm sm:text-base tracking-tight text-white truncate">
              Meu Calendário & Prazos
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-xs font-bold text-white bg-white/15 hover:bg-white/25 rounded-xl transition border border-white/20 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Fechar</span>
          </button>
        </div>

        {/* Barra de Filtros e Legendas Rápidas */}
        <div
          className={`px-4 sm:px-6 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between transition-all duration-300 ease-in-out shrink-0 ${
            isDrawMode ? 'py-2 gap-1.5' : 'py-3 gap-3'
          }`}
        >
          <div
            className={`flex flex-wrap items-center gap-1.5 transition-all duration-300 ease-in-out overflow-hidden ${
              isDrawMode ? 'max-h-0 opacity-0 w-full pointer-events-none' : 'max-h-[220px] opacity-100'
            }`}
          >
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                selectedFilter === 'all'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <span>Todos ({allCalendarItems.length})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('documents')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                selectedFilter === 'documents'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-white text-rose-700 border border-rose-200 hover:bg-rose-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Documentos Pendentes ({pendingCategories.length})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('assessments')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                selectedFilter === 'assessments'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>Minhas Avaliações ({savedAssessments.length})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('activities')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                selectedFilter === 'activities'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-white text-teal-700 border border-teal-200 hover:bg-teal-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-teal-500" />
              <span>Minhas Atividades ({savedActivities.length})</span>
            </button>

            <button
              onClick={() => setSelectedFilter('events')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                selectedFilter === 'events'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-amber-700 border border-amber-200 hover:bg-amber-50'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Eventos da Escola ({schoolEvents.length})</span>
            </button>
          </div>

          {/* Navegação de Mês + Ferramentas */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={goToToday}
              className="px-2.5 py-1 text-xs font-bold text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg border border-sky-200 transition"
            >
              Hoje
            </button>
            <div className="flex items-center bg-white rounded-xl border border-slate-200 shadow-2xs">
              <button
                type="button"
                onClick={prevMonth}
                className="p-1.5 text-slate-500 hover:text-slate-800 transition"
                title="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 text-xs font-extrabold text-slate-800 min-w-[130px] text-center">
                {monthNames[month]} {year}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1.5 text-slate-500 hover:text-slate-800 transition"
                title="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Botão Canetinha e Botão Novo / Controles da Caneta no Topo */}
            {isDrawMode ? (
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-900 text-white px-2.5 py-1 rounded-xl shadow-md border border-slate-700 animate-fadeIn">
                <div className="flex items-center gap-1 pr-1 border-r border-slate-700">
                  <Pencil className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] font-black text-amber-300 hidden md:inline">Caneta</span>
                </div>

                {/* Cores */}
                <div className="flex items-center gap-1">
                  {[
                    { color: '#ef4444', label: 'Vermelho' },
                    { color: '#eab308', label: 'Amarelo' },
                    { color: '#3b82f6', label: 'Azul' },
                    { color: '#10b981', label: 'Verde' },
                    { color: '#8b5cf6', label: 'Roxo' },
                    { color: '#1e293b', label: 'Grafite' },
                  ].map((c) => (
                    <button
                      key={c.color}
                      type="button"
                      onClick={() => {
                        setDrawColor(c.color);
                        setIsEraser(false);
                      }}
                      style={{ backgroundColor: c.color }}
                      className={`w-4 h-4 rounded-full border-2 transition cursor-pointer ${
                        !isEraser && drawColor === c.color
                          ? 'border-white scale-110 shadow-xs'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>

                {/* Espessura */}
                <div className="flex items-center gap-0.5 bg-slate-800 px-1 py-0.5 rounded text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => setDrawSize(2)}
                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${
                      drawSize === 2 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Traço Fino"
                  >
                    1x
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawSize(4)}
                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${
                      drawSize === 4 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Traço Médio"
                  >
                    2x
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawSize(7)}
                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${
                      drawSize === 7 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                    title="Traço Grosso"
                  >
                    3x
                  </button>
                </div>

                {/* Borracha */}
                <button
                  type="button"
                  onClick={() => setIsEraser(!isEraser)}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                    isEraser
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                  title="Alternar Borracha"
                >
                  <Eraser className="w-3 h-3" />
                  <span className="hidden sm:inline">Borracha</span>
                </button>

                {/* Zoom Área para escrever com o dedo */}
                <button
                  type="button"
                  onClick={() => {
                    setIsFitMonthView(false);
                    setIsPanMode(false);
                    setIsZoomSelectMode((prev) => !prev);
                  }}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                    isZoomSelectMode
                      ? 'bg-indigo-600 text-white font-black ring-2 ring-indigo-300'
                      : 'bg-slate-800 text-slate-200 hover:text-white'
                  }`}
                  title="Selecionar uma área do calendário para dar zoom e escrever com mais espaço"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{isZoomSelectMode ? 'Selecione a área...' : 'Zoom Área'}</span>
                </button>

                {zoomState.scale <= 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsZoomSelectMode(false);
                      setIsPanMode(false);
                      setIsFitMonthView((prev) => !prev);
                    }}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                      isFitMonthView
                        ? 'bg-sky-600 text-white font-black'
                        : 'bg-slate-800 text-slate-200 hover:text-white'
                    }`}
                    title="Zoom out: visualizar todo o mês de uma vez na tela"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                    <span>{isFitMonthView ? 'Ampliar' : 'Mês Inteiro'}</span>
                  </button>
                )}

                {zoomState.scale > 1 && (
                  <div className="flex items-center gap-1 bg-slate-800 px-1.5 py-0.5 rounded-lg border border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setIsZoomSelectMode(false);
                        setIsPanMode((prev) => !prev);
                      }}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                        isPanMode
                          ? 'bg-amber-500 text-slate-950 font-black'
                          : 'text-slate-200 hover:bg-slate-700'
                      }`}
                      title="Mover / centralizar a área ampliada com 1 dedo ou mouse (ou use 2 dedos direto na tela)"
                    >
                      <Hand className="w-3 h-3" />
                      <span>Mover</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => adjustZoomStep(-0.4)}
                      className="px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-black cursor-pointer"
                      title="Diminuir zoom"
                    >
                      −
                    </button>

                    <span className="text-[10px] font-extrabold text-sky-300 px-0.5">
                      {zoomState.scale.toFixed(1)}x
                    </span>

                    <button
                      type="button"
                      onClick={() => adjustZoomStep(0.4)}
                      className="px-1.5 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-black cursor-pointer"
                      title="Aumentar zoom"
                    >
                      +
                    </button>

                    <button
                      type="button"
                      onClick={resetCalendarZoom}
                      className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black transition cursor-pointer"
                      title="Voltar ao tamanho normal (1x)"
                    >
                      <ZoomOut className="w-3 h-3" />
                      <span>1x</span>
                    </button>
                  </div>
                )}

                {/* Concluir */}
                <button
                  type="button"
                  onClick={() => {
                    resetCalendarZoom();
                    setIsDrawMode(false);
                  }}
                  className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black rounded-lg shadow transition flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Concluir</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    resetCalendarZoom();
                    setIsFitMonthView((prev) => !prev);
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded-xl border transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                    isFitMonthView
                      ? 'bg-sky-600 text-white border-sky-700 hover:bg-sky-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                  title={
                    isFitMonthView
                      ? 'Voltar aos blocos grandes com rolagem'
                      : 'Zoom out: visualizar todo o calendário do mês de uma vez só'
                  }
                >
                  {isFitMonthView ? <ZoomIn className="w-3.5 h-3.5" /> : <ZoomOut className="w-3.5 h-3.5 text-sky-600" />}
                  <span>{isFitMonthView ? 'Ampliar Dias' : 'Mês Inteiro'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDrawMode(true)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-xl border transition flex items-center gap-1.5 shadow-2xs cursor-pointer ${
                    hasDoodle
                      ? 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                  title="Rabiscar e desenhar sobre o calendário com uma canetinha"
                >
                  <Pencil className="w-3.5 h-3.5 text-amber-600" />
                  <span className="hidden sm:inline">Caneta / Rabiscar</span>
                  {hasDoodle && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleDayDoubleClick(new Date().toISOString().split('T')[0])}
                  className="px-2.5 py-1 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-2xs transition flex items-center gap-1 cursor-pointer"
                  title="Novo Registro ou Agendamento"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Novo</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Barra de Filtro de Turma e Aulas do Dia (encolhe suavemente no modo desenho) */}
        <div
          className={`bg-indigo-50/50 flex flex-wrap items-center justify-between gap-3 text-xs transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
            isDrawMode
              ? 'max-h-0 opacity-0 py-0 px-6 border-b-0 pointer-events-none'
              : 'max-h-[240px] opacity-100 px-6 py-2 border-b border-indigo-100/80'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 font-extrabold text-indigo-950">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Filtrar por Turma:</span>
            </div>

            {/* Dropdown seletor de turmas */}
            <div className="relative inline-flex items-center">
              <select
                value={selectedTurmaFilter}
                onChange={(e) => setSelectedTurmaFilter(e.target.value)}
                className="pl-3 pr-8 py-1 rounded-xl bg-white border border-indigo-200 font-extrabold text-xs text-indigo-950 shadow-2xs focus:ring-2 focus:ring-indigo-400 focus:outline-none cursor-pointer"
              >
                <option value="all">Todas as Turmas (Visão Geral)</option>
                <option value="today_classes">
                  ⭐ Somente Aulas de Hoje {todaysTurmas.length > 0 ? `(${todaysTurmas.join(', ')})` : ''}
                </option>
                <optgroup label="Turmas">
                  {availableTurmas.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Botões Rápidos para as Turmas de Hoje */}
            {todaysTurmas.length > 0 && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-indigo-200">
                <span className="text-[11px] font-bold text-slate-500">Turmas de hoje:</span>
                {todaysTurmas.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTurmaFilter(selectedTurmaFilter === t ? 'all' : t)}
                    className={`px-2 py-0.5 rounded-lg text-[11px] font-black transition cursor-pointer border ${
                      selectedTurmaFilter === t
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'
                    }`}
                    title={`Ver somente o que foi feito na turma ${t}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Indicador de Filtro Ativo */}
          {selectedTurmaFilter !== 'all' && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-indigo-600 text-white font-black text-[11px] shadow-2xs">
                <span>
                  {selectedTurmaFilter === 'today_classes'
                    ? 'Exibindo somente Aulas de Hoje'
                    : `Histórico exclusivo: ${selectedTurmaFilter}`}
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-white font-extrabold">
                  {filteredItems.length} item(ns)
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedTurmaFilter('all')}
                className="text-[11px] font-bold text-indigo-700 hover:text-rose-600 underline cursor-pointer"
              >
                Limpar filtro de turma
              </button>
            </div>
          )}
        </div>

        {/* Grade do Calendário + Painel Lateral de Detalhes */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Coluna da Grade Mensal com suporte a Rabisco/Caneta e Duplo Clique */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs flex flex-col relative select-none">
            
            {/* Dica amigável com altura animada */}
            <div
              className={`flex items-center justify-between text-[11px] text-slate-500 px-1 transition-all duration-300 ease-in-out overflow-hidden ${
                isDrawMode ? 'max-h-0 opacity-0 mb-0 min-h-0' : 'max-h-[80px] opacity-100 mb-2 min-h-[20px]'
              }`}
            >
              <span className="flex items-center gap-1 text-slate-600">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Clique e segure (ou dê <strong>duplo clique</strong>) em qualquer dia para agendar <strong>atividades</strong> ou <strong>avaliações</strong>.</span>
              </span>
              {hasDoodle && (
                <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-semibold shrink-0 ml-2">
                  Contém anotações a caneta
                </span>
              )}
            </div>

            {/* VIEWPORT DE ZOOM DO CALENDÁRIO */}
            <div
              ref={zoomViewportRef}
              style={isFitMonthView && zoomState.scale === 1 && fitHeight ? { height: `${fitHeight}px` } : undefined}
              className={`relative flex-1 flex flex-col rounded-xl ${
                isFitMonthView || zoomState.scale > 1 || isZoomSelectMode
                  ? 'overflow-hidden'
                  : 'overflow-x-auto overflow-y-hidden'
              }`}
            >
              {isZoomSelectMode && (
                <div
                  onPointerDown={handleZoomPointerDown}
                  onPointerMove={handleZoomPointerMove}
                  onPointerUp={handleZoomPointerUp}
                  className="absolute inset-0 z-20 bg-indigo-950/15 cursor-crosshair touch-none select-none"
                >
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-extrabold shadow-lg whitespace-nowrap pointer-events-none">
                    Arraste ou toque no dia para dar zoom
                  </div>
                  {zoomBox && (
                    <div
                      style={{
                        left: Math.min(zoomBox.x, zoomBox.x + zoomBox.w),
                        top: Math.min(zoomBox.y, zoomBox.y + zoomBox.h),
                        width: Math.abs(zoomBox.w),
                        height: Math.abs(zoomBox.h),
                      }}
                      className="absolute border-2 border-dashed border-indigo-600 bg-indigo-500/20 rounded-lg pointer-events-none"
                    />
                  )}
                </div>
              )}

              {/* ÁREA DA GRADE COM O CANVAS ACOPLADO DIRETAMENTE (SEM DESLOCAMENTO) */}
              <div
                ref={gridContainerRef}
                style={{
                  transform:
                    isFitMonthView && zoomState.scale === 1
                      ? `translate(0px, 0px) scale(${fitScale})`
                      : `translate(${zoomState.tx}px, ${zoomState.ty}px) scale(${zoomState.scale})`,
                  transformOrigin: '0 0',
                  transition: zoomBox || isGestureActive ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative flex-1 flex flex-col min-w-[680px] sm:min-w-0"
              >
                {/* CANVAS TRANSPARENTE FIXADO EXATAMENTE NA ÁREA DAS CÉLULAS DO CALENDÁRIO */}
                <canvas
                  ref={canvasRef}
                  className={`absolute inset-0 z-10 w-full h-full rounded-xl ${
                    isDrawMode && !isZoomSelectMode
                      ? isPanMode && zoomState.scale > 1
                        ? 'cursor-grab active:cursor-grabbing pointer-events-auto touch-none'
                        : 'cursor-crosshair pointer-events-auto touch-none'
                      : 'pointer-events-none'
                  }`}
                  style={{ touchAction: isDrawMode && !isZoomSelectMode ? 'none' : 'auto' }}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />

              {/* Dias da Semana */}
              <div className="grid grid-cols-7 gap-2 sm:gap-2.5 text-center font-extrabold text-[11px] text-slate-400 uppercase tracking-wider mb-2">
                <span>Dom</span>
                <span>Seg</span>
                <span>Ter</span>
                <span>Qua</span>
                <span>Qui</span>
                <span>Sex</span>
                <span>Sáb</span>
              </div>

              {/* Células dos Dias */}
              <div className="grid grid-cols-7 gap-2 sm:gap-2.5 flex-1">
              {calendarGrid.map((day, idx) => {
                const dayItems = itemsByDate[day.dateStr] || [];
                const isSelected = selectedDayEvents === day.dateStr;

                return (
                  <div
                    key={`${day.dateStr}-${idx}`}
                    onMouseDown={(e) => handleDayMouseDownOrTouchStart(e, day.dateStr)}
                    onMouseMove={handleDayTouchOrMouseMove}
                    onMouseUp={() => handleDayMouseUpOrTouchEnd(day.dateStr)}
                    onMouseLeave={() => {
                      if (longPressTimerRef.current) {
                        clearTimeout(longPressTimerRef.current);
                        longPressTimerRef.current = null;
                      }
                    }}
                    onTouchStart={(e) => handleDayMouseDownOrTouchStart(e, day.dateStr)}
                    onTouchMove={handleDayTouchOrMouseMove}
                    onTouchEnd={() => handleDayMouseUpOrTouchEnd(day.dateStr)}
                    onTouchCancel={() => {
                      if (longPressTimerRef.current) {
                        clearTimeout(longPressTimerRef.current);
                        longPressTimerRef.current = null;
                      }
                      if (dayTouchStartPosRef.current) dayTouchStartPosRef.current.moved = true;
                    }}
                    onDoubleClick={() => {
                      if (isZoomOrDrawBlocked()) return;
                      handleDayDoubleClick(day.dateStr);
                    }}
                    onClick={() => {
                      if (isZoomOrDrawBlocked() || dayTouchStartPosRef.current?.moved) return;
                      setSelectedDayEvents(day.dateStr);
                      if (dayItems.length > 0) {
                        handleDayDoubleClick(day.dateStr, 'view');
                      }
                    }}
                    title="Clique para ver detalhes • Segure ou dê duplo clique para agendar Atividade ou Avaliação"
                    className={`aspect-square min-h-[88px] sm:min-h-[96px] p-2 rounded-2xl border transition-all duration-150 flex flex-col justify-between cursor-pointer select-none ${
                      !day.isCurrentMonth
                        ? 'bg-slate-50/50 border-slate-100 text-slate-300'
                        : day.isToday
                        ? 'bg-sky-50/60 border-sky-400 ring-2 ring-sky-300/60'
                        : isSelected
                        ? 'bg-indigo-50 border-indigo-400 ring-2 ring-indigo-300'
                        : 'bg-white border-slate-200/80 hover:border-sky-300 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-black inline-flex items-center justify-center w-5 h-5 rounded-full ${
                          day.isToday
                            ? 'bg-sky-600 text-white shadow-2xs'
                            : isSelected
                            ? 'bg-indigo-600 text-white'
                            : day.isCurrentMonth
                            ? 'text-slate-700'
                            : 'text-slate-300'
                        }`}
                      >
                        {day.dayNumber}
                      </span>

                      {dayItems.length > 0 && (
                        <span className="text-[10px] font-extrabold px-1.5 rounded-full bg-slate-100 text-slate-700">
                          {dayItems.length}
                        </span>
                      )}
                    </div>

                    {/* Marcadores / Badges no dia */}
                    <div className="space-y-0.5 mt-1 overflow-hidden">
                      {dayItems.slice(0, 2).map((item) => {
                        let color = 'bg-slate-100 text-slate-700 border-slate-200';
                        if (item.type === 'document') color = 'bg-rose-50 text-rose-800 border-rose-200 font-bold';
                        else if (item.type === 'assessment') color = 'bg-indigo-50 text-indigo-800 border-indigo-200 font-bold';
                        else if (item.type === 'activity') color = 'bg-teal-50 text-teal-800 border-teal-200 font-bold';
                        else if (item.type === 'event') color = 'bg-amber-50 text-amber-900 border-amber-200 font-semibold';

                        return (
                          <div
                            key={item.id}
                            className={`text-[9px] px-1 py-0.2 rounded border truncate leading-tight ${color}`}
                          >
                            {item.title}
                          </div>
                        );
                      })}
                      {dayItems.length > 2 && (
                        <span className="text-[9px] text-slate-400 font-bold block text-right">
                          +{dayItems.length - 2} mais
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          </div>
        </div>

          {/* Painel Lateral com Lista Cronológica de Prazos e Eventos */}
          <div className="lg:col-span-4 flex flex-col space-y-4">
            
            {/* Título da Lista */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-sky-600" />
                  <span>
                    {selectedDayEvents
                      ? `Itens do dia ${selectedDayEvents.split('-').reverse().join('/')}${selectedTurmaFilter !== 'all' ? ` (${selectedTurmaFilter})` : ''}`
                      : selectedTurmaFilter !== 'all'
                      ? `Compromissos da Turma: ${selectedTurmaFilter}`
                      : 'Próximos Prazos & Compromissos'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  {selectedDayEvents
                    ? 'Clique no dia novamente para ver todos'
                    : selectedTurmaFilter !== 'all'
                    ? `Visualizando apenas atividades e avaliações do ${selectedTurmaFilter}`
                    : 'Listagem cronológica organizada'}
                </p>
              </div>

              {selectedDayEvents && (
                <button
                  type="button"
                  onClick={() => setSelectedDayEvents(null)}
                  className="text-[10px] font-bold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-lg"
                >
                  Ver todos
                </button>
              )}
            </div>

            {/* Lista dos Itens */}
            <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
              {(selectedDayEvents ? itemsByDate[selectedDayEvents] || [] : filteredItems).length === 0 ? (
                <div className="p-8 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-1.5 opacity-30 text-emerald-500" />
                  <p className="text-xs font-bold text-slate-600">Nenhum prazo ou compromisso encontrado.</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Você pode agendar avaliações ou atividades diretamente pela Matriz Curricular.
                  </p>
                </div>
              ) : (
                (selectedDayEvents ? itemsByDate[selectedDayEvents] || [] : filteredItems).map((item) => {
                  const isDocument = item.type === 'document';
                  const isAssessment = item.type === 'assessment';
                  const isActivity = item.type === 'activity';

                  let badge = {
                    label: 'Evento Oficial',
                    classes: 'bg-amber-100 text-amber-900 border-amber-200',
                  };
                  if (isDocument) {
                    badge = {
                      label: 'Prazo de Documento',
                      classes: 'bg-rose-100 text-rose-800 border-rose-200',
                    };
                  } else if (isAssessment) {
                    badge = {
                      label: 'Minha Avaliação',
                      classes: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                    };
                  } else if (isActivity) {
                    badge = {
                      label: 'Minha Atividade',
                      classes: 'bg-teal-100 text-teal-800 border-teal-200',
                    };
                  }

                  const formattedDate = item.date.split('-').reverse().join('/');

                  return (
                    <div
                      key={item.id}
                      className="p-3 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:border-sky-300 transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${badge.classes}`}>
                            {badge.label}
                          </span>
                          {item.turma && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-violet-100 text-violet-900 border border-violet-200 flex items-center gap-1">
                              <Users className="w-2.5 h-2.5" />
                              <span>{item.turma}</span>
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1 font-mono">
                          <CalendarIcon className="w-3 h-3 text-slate-400" />
                          <span>{formattedDate}</span>
                        </span>
                      </div>

                      <h5 className="text-xs font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h5>

                      {item.details && (
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {item.details}
                        </p>
                      )}

                      {/* Ações Específicas */}
                      <div className="pt-1 flex items-center justify-between border-t border-slate-100">
                        {isDocument && onOpenUploadForCategory && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenUploadForCategory(item.meta);
                            }}
                            className="text-[11px] font-extrabold text-rose-700 hover:text-rose-900 flex items-center gap-1 hover:underline"
                          >
                            <Send className="w-3 h-3" />
                            <span>Enviar Documento Agora</span>
                          </button>
                        )}

                        {(isAssessment || isActivity || (item.type === 'event' && String(item.id).startsWith('custom-'))) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item)}
                            className="text-[11px] text-slate-400 hover:text-rose-600 flex items-center gap-1 transition ml-auto"
                            title="Remover agendamento"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Excluir</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

        </div>

      </div>
    </div>

    {/* MODAL DO DIA: VISUALIZAR EVENTOS DA ESCOLA / SALVOS OU AGENDAR ATIVIDADE */}
    {quickAddModalDate && (() => {
      const dayModalItems = itemsByDate[quickAddModalDate] || [];
      const formattedDate = quickAddModalDate.split('-').reverse().join('/');
      return (
        <div
          style={{ zIndex: 99999 }}
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fadeIn"
        >
          <div className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 animate-scaleIn">
            <div className="px-5 py-3.5 bg-gradient-to-r from-sky-600 via-indigo-600 to-teal-600 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-white/20 rounded-xl">
                  <CalendarIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">
                    Dia {formattedDate}
                  </h4>
                  <p className="text-[11px] text-sky-100">
                    {dayModalItems.length > 0
                      ? `${dayModalItems.length} registro(s) salvo(s) nesta data`
                      : 'Nenhum evento registrado nesta data'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickAddModalDate(null)}
                className="p-1 hover:bg-white/20 rounded-lg text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Abas: Ver Eventos Salvos vs Escrever Nova Atividade */}
            <div className="px-4 pt-3 pb-2 bg-slate-50 border-b border-slate-200 grid grid-cols-2 gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDayModalTab('view')}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  dayModalTab === 'view'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Eventos ({dayModalItems.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setDayModalTab('add')}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  dayModalTab === 'add'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nova Atividade</span>
              </button>
            </div>

            {dayModalTab === 'view' ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
                  {dayModalItems.length === 0 ? (
                    <div className="py-8 text-center space-y-2">
                      <CalendarIcon className="w-9 h-9 text-slate-300 mx-auto" />
                      <p className="text-xs font-bold text-slate-600">
                        Nenhum evento da escola ou atividade para este dia.
                      </p>
                      <button
                        type="button"
                        onClick={() => setDayModalTab('add')}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Escrever Atividade / Avaliação</span>
                      </button>
                    </div>
                  ) : (
                    dayModalItems.map((item) => {
                      const isCustom =
                        item.type === 'assessment' ||
                        item.type === 'activity' ||
                        (item.type === 'event' && String(item.id).startsWith('custom-'));

                      let badgeLabel = 'Evento da Escola';
                      let badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
                      let cardBorder = 'border-amber-200 bg-amber-50/40';
                      if (item.type === 'document') {
                        badgeLabel = 'Documento Pendente';
                        badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
                        cardBorder = 'border-rose-200 bg-rose-50/40';
                      } else if (item.type === 'assessment') {
                        badgeLabel = 'Avaliação';
                        badgeClass = 'bg-indigo-100 text-indigo-800 border-indigo-200';
                        cardBorder = 'border-indigo-200 bg-indigo-50/40';
                      } else if (item.type === 'activity') {
                        badgeLabel = 'Atividade';
                        badgeClass = 'bg-teal-100 text-teal-800 border-teal-200';
                        cardBorder = 'border-teal-200 bg-teal-50/40';
                      }

                      return (
                        <div key={item.id} className={`p-3 rounded-2xl border ${cardBorder} space-y-1.5`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${badgeClass}`}>
                              {badgeLabel}
                            </span>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition cursor-pointer"
                                title="Excluir item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <h5 className="text-xs font-extrabold text-slate-800 leading-snug">
                            {item.title}
                          </h5>
                          {item.details && (
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              {item.details}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuickAddModalDate(null)}
                    className="px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/70 rounded-xl transition cursor-pointer"
                  >
                    Fechar
                  </button>
                  <button
                    type="button"
                    onClick={() => setDayModalTab('add')}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Escrever Atividade</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveQuickItem} className="p-5 space-y-4 overflow-y-auto">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Tipo de Agendamento *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {/* 1. ATIVIDADE */}
                    <button
                      type="button"
                      onClick={() => setQuickAddType('activity')}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border flex flex-col items-center gap-1 transition cursor-pointer ${
                        quickAddType === 'activity'
                          ? 'bg-teal-50 border-teal-500 text-teal-800 ring-2 ring-teal-300'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                      <span>Atividade</span>
                    </button>

                    {/* 2. AVALIAÇÃO */}
                    <button
                      type="button"
                      onClick={() => setQuickAddType('assessment')}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border flex flex-col items-center gap-1 transition cursor-pointer ${
                        quickAddType === 'assessment'
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-800 ring-2 ring-indigo-300'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                      <span>Avaliação</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Título *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={quickAddType === 'activity' ? "Ex: Trabalho de Ciências em Grupo" : "Ex: Prova Bimestral de Matemática"}
                    value={quickAddTitle}
                    onChange={(e) => setQuickAddTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Turma (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: 9º Ano A (ou deixe vazio para todas)"
                    value={quickAddTurma}
                    onChange={(e) => setQuickAddTurma(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Detalhes / Orientações (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ex: Trazer material para elaboração dos cartazes..."
                    value={quickAddDetails}
                    onChange={(e) => setQuickAddDetails(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setQuickAddModalDate(null)}
                    className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!quickAddTitle.trim()}
                    className="px-4 py-2 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Salvar no Calendário</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      );
    })()}
    </>
  );
};
