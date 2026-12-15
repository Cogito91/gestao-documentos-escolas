import React, { useEffect, useState } from 'react';
import { X, CheckCircle, RotateCcw, FileText, Download, ExternalLink, Loader2, AlertTriangle, Camera } from 'lucide-react';
import { SchoolDocument } from '../../types/database.types';
import { documentService } from '../../services/documentService';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../contexts/AuthContext';
import { showToast } from '../common/Toast';

interface ReviewModalProps {
  document: SchoolDocument | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  document,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionType, setActionType] = useState<'aprovado' | 'devolvido' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFeedback(document?.feedback || '');
      setError(null);
      setActionType(null);
    }
  }, [document?.id, isOpen]);

  if (!isOpen || !document) return null;

  const handleReview = async (status: 'aprovado' | 'devolvido') => {
    if (!user) return;
    if (status === 'devolvido' && !feedback.trim()) {
      setError('Por favor, descreva o motivo da devolução e as orientações para o professor.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Atualiza o status e feedback do documento no banco
      await documentService.reviewDocument(document.id, user.id, status, feedback);

      // 2. Dispara notificação automática para o professor
      const notifTitle = status === 'aprovado' 
        ? 'Documento Aprovado pela Coordenação' 
        : 'Documento Devolvido para Ajustes';
      const notifMsg = status === 'aprovado'
        ? `Seu documento "${document.title}" foi aprovado com sucesso.`
        : `O documento "${document.title}" foi devolvido com apontamentos da coordenação: "${feedback.slice(0, 100)}..."`;

      try {
        await notificationService.createNotification(
          document.teacher_id,
          notifTitle,
          notifMsg,
          'document_status'
        );
      } catch (notifErr) {
        console.warn('Falha ao enviar notificação (revisão salva):', notifErr);
      }

      showToast(
        status === 'aprovado'
          ? 'Documento aprovado e professor notificado!'
          : 'Documento devolvido com apontamentos!',
        'success'
      );
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Falha na revisão:', err);
      setError(err.message || 'Erro ao processar a avaliação pedagógica.');
    } finally {
      setLoading(false);
    }
  };

  const fileUrlLower = (document.file_url || '').toLowerCase();
  const fileNameLower = (document.file_name || '').toLowerCase();
  const isImageFile =
    document.file_type?.startsWith('image/') ||
    fileUrlLower.startsWith('data:image/') ||
    /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/i.test(fileUrlLower) ||
    /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(fileNameLower);
  const isPdfFile =
    document.file_type === 'application/pdf' ||
    fileUrlLower.startsWith('data:application/pdf') ||
    /\.pdf(\?|$)/i.test(fileUrlLower) ||
    /\.pdf$/i.test(fileNameLower);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-100 animate-scaleIn">
        
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 bg-purple-50/50 shrink-0">
          <div className="min-w-0 pr-2">
            <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">Parecer da Coordenação</span>
            <h3 className="font-bold text-slate-800 text-sm sm:text-base truncate">{document.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Informações da Entrega + Visualização do Documento */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Professor:</span>
              <span className="font-semibold text-slate-800">{document.teacher?.full_name || 'Professor'}</span>
            </div>
            {document.teacher?.discipline && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Disciplina:</span>
                <span className="font-medium text-slate-700">{document.teacher.discipline}</span>
              </div>
            )}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Categoria:</span>
              <span className="font-medium text-blue-600">{document.category?.name || 'Geral'}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Data de Envio:</span>
              <span className="text-slate-700">
                {new Date(document.submitted_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            {document.description && (
              <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-600">
                <span className="font-semibold text-slate-700">Observação do professor: </span>
                {document.description}
              </div>
            )}

            {/* Pré-visualização direta do documento enviado */}
            <div className="pt-2.5 border-t border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-slate-700 font-bold truncate max-w-[260px]">
                  📎 {document.file_name}
                </span>
                {document.file_url && (
                  <a
                    href={document.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-2xs shrink-0"
                  >
                    <span>Abrir / Baixar</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {document.file_url ? (
                isImageFile ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-2 flex justify-center">
                    <img
                      src={document.file_url}
                      alt={document.file_name}
                      className="max-h-72 w-auto rounded-lg object-contain"
                    />
                  </div>
                ) : isPdfFile ? (
                  (() => {
                    const isEmbeddablePdf =
                      fileUrlLower.startsWith('data:application/pdf') ||
                      fileUrlLower.startsWith('blob:') ||
                      fileUrlLower.includes('supabase.co');
                    return (
                      <div className="space-y-2">
                        {isEmbeddablePdf && (
                          <iframe
                            src={document.file_url}
                            title={document.file_name}
                            className="hidden sm:block w-full h-72 rounded-xl border border-slate-200 bg-white"
                          />
                        )}
                        <a
                          href={document.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className={`rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-50 p-3.5 flex items-center gap-3 transition ${
                            isEmbeddablePdf ? 'sm:hidden' : ''
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center font-black text-[11px] shrink-0 shadow-xs">
                            PDF
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-800 truncate">{document.file_name}</p>
                            <p className="text-[11px] text-rose-700 font-medium">
                              Toque aqui ou em <strong>Abrir / Baixar</strong> para visualizar o PDF
                            </p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-rose-600 shrink-0" />
                        </a>
                      </div>
                    );
                  })()
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">
                    <FileText className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                    Pré-visualização não disponível para este formato. Clique em <strong>Abrir / Baixar</strong> acima para visualizar.
                  </div>
                )
              ) : null}
            </div>

            {/* Evidências Anexadas pelo Professor */}
            {document.evidence_files && document.evidence_files.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                <span className="text-xs font-bold text-amber-800 flex items-center space-x-1">
                  <Camera className="w-3.5 h-3.5 text-amber-600" />
                  <span>Evidências Anexadas ({document.evidence_files.length}):</span>
                </span>
                <div className="space-y-1">
                  {document.evidence_files.map((ev, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                      <span className="text-xs text-slate-700 truncate max-w-[210px]">
                        📸 {ev.name}
                      </span>
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline shrink-0"
                      >
                        <span>Abrir / Baixar</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Campo de Feedback / Orientações Pedagógicas */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Parecer Pedagógico / Observações (Obrigatório em caso de Devolução):
            </label>
            <textarea
              rows={3}
              placeholder="Ex: Favor ajustar os objetivos específicos da aula 3 e incluir os critérios da avaliação diagnóstica..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
            />
          </div>

          {/* Botões de Decisão */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => handleReview('devolvido')}
              disabled={loading}
              className="py-2.5 px-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading && actionType === 'devolvido' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Devolver com Ajustes</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleReview('aprovado')}
              disabled={loading}
              className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading && actionType === 'aprovado' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Aprovar Documento</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
