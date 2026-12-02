import React, { useState } from 'react';
import { Lock, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { formatPortalDate, type PortalMessage } from '../../types/portal';

interface ThreadMessagesProps {
  messages: PortalMessage[];
  viewerRole: 'client' | 'admin';
  allowInternalNotes?: boolean;
  placeholder?: string;
  emptyText?: string;
  onSendMessage: (body: string, isInternal?: boolean) => Promise<void>;
}

export const ThreadMessages: React.FC<ThreadMessagesProps> = ({
  messages,
  viewerRole,
  allowInternalNotes = false,
  placeholder = 'Напишите сообщение или уточнение…',
  emptyText = 'Сообщений пока нет. Напишите первым, чтобы зафиксировать детали.',
  onSendMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (trimmed.length < 2 || trimmed.length > 3000) {
      setError('Сообщение должно содержать от 2 до 3000 символов.');
      return;
    }

    setError('');
    setSending(true);
    try {
      await onSendMessage(trimmed, allowInternalNotes ? isInternal : false);
      setDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось отправить сообщение.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <div className="p-4 bg-[#F7F8F5] border border-[#202623]/12 text-xs sm:typo-body-sm text-[#4B544F]">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
          {messages.map((msg) => {
            if (msg.authorRole === 'system') {
              return (
                <div
                  key={msg.id}
                  className="px-4 py-3 bg-[#E7EAE4]/70 border border-[#202623]/12 text-xs text-[#2C3430]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-mono font-bold uppercase tracking-[0.06em] text-[#136045]">
                      {msg.authorName}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-[#4B544F]">
                      {formatPortalDate(msg.createdAt)}
                    </span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-line">{msg.body}</p>
                </div>
              );
            }

            if (msg.isInternal) {
              return (
                <div
                  key={msg.id}
                  className="p-4 bg-[#E7EAE4] border border-[#202623]/25 border-l-4 border-l-[#202623]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <div className="inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-[#202623]" strokeWidth={1.75} aria-hidden="true" />
                      <span className="text-xs font-bold text-[#202623]">{msg.authorName}</span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#202623]">
                        · Внутренняя заметка (скрыта от клиента)
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-[#4B544F]">
                      {formatPortalDate(msg.createdAt)}
                    </span>
                  </div>
                  <p className="typo-body-sm text-[#202623] leading-relaxed whitespace-pre-line">
                    {msg.body}
                  </p>
                </div>
              );
            }

            const isOwn = msg.authorRole === viewerRole;
            const roleTag = msg.authorRole === 'admin' ? 'Команда EMETUM' : 'Клиент';

            return (
              <div
                key={msg.id}
                className={`p-4 border ${
                  msg.authorRole === 'admin'
                    ? 'bg-white border-[#197A59]/35 border-l-2 border-l-[#197A59]'
                    : isOwn
                      ? 'bg-[#F7F8F5] border-[#202623]/16'
                      : 'bg-white border-[#202623]/16'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#202623]">{msg.authorName}</span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#4B544F]">
                      · {roleTag}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-[11px] text-[#4B544F]">
                    {formatPortalDate(msg.createdAt)}
                  </span>
                </div>
                <p className="typo-body-sm text-[#2C3430] leading-relaxed whitespace-pre-line">
                  {msg.body}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="pt-2 border-t border-[#202623]/12 space-y-3">
        <label className="sr-only" htmlFor="portal-thread-message">
          Текст сообщения
        </label>
        <textarea
          id="portal-thread-message"
          rows={3}
          maxLength={3000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            allowInternalNotes && isInternal
              ? 'Запишите внутренний комментарий для команды (клиент его не увидит)…'
              : placeholder
          }
          className={`w-full px-4 py-2.5 text-[#202623] border focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body-sm resize-y ${
            allowInternalNotes && isInternal
              ? 'bg-[#F3F4F1] border-[#202623]/35'
              : 'bg-[#E7EAE4] border-[#202623]/20'
          }`}
        />

        {allowInternalNotes && (
          <label className="flex items-center gap-2.5 cursor-pointer py-1">
            <input
              type="checkbox"
              checked={isInternal}
              onChange={(e) => setIsInternal(e.target.checked)}
              className="w-4 h-4 accent-[#202623]"
            />
            <span className="text-xs font-semibold text-[#2C3430]">
              Внутренняя заметка (скрыта от клиента, письмо не отправляется)
            </span>
          </label>
        )}

        {error && (
          <p className="text-xs text-red-700 font-medium" role="alert">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[#4B544F]">
            {allowInternalNotes && isInternal
              ? 'Будет сохранено только для собственника EMETUM.'
              : 'Ответ сохранится в ленте и продублируется уведомлением по email.'}
          </span>
          <Button
            type="submit"
            variant="dark"
            size="sm"
            isLoading={sending}
            className="gap-2 shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-[#54CFA3]" strokeWidth={1.75} aria-hidden="true" />
            <span>{allowInternalNotes && isInternal ? 'Сохранить заметку' : 'Отправить'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
