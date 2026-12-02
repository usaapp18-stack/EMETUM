import React, { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { useAuth } from '../context/AuthContext';

interface ForgotPasswordPageProps {
  onNavigate: (path: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { authFetch } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    message: string;
    smtpConfigured: boolean;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Укажите корректный email, использованный при отправке заявки.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await authFetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Не удалось обработать запрос. Попробуйте позже.');
        return;
      }

      setSubmittedState({
        message:
          data?.message ||
          'Если такой email зарегистрирован, мы отправили инструкцию по восстановлению пароля.',
        smtpConfigured: Boolean(data?.smtpConfigured),
      });
    } catch {
      setError('Ошибка соединения с сервером.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionContainer paddingY="md">
      <div className="max-w-lg mx-auto">
        <span className="rule-accent mb-4" aria-hidden="true" />
        <h1 className="typo-h1 text-[#202623] tracking-tight">
          Восстановление пароля
        </h1>
        <p className="typo-subtitle text-[#4B544F] mt-3 leading-relaxed">
          Укажите email, на который регистрировалась заявка — отправим одноразовую ссылку для
          установки нового пароля.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 p-6 sm:p-9 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-5"
        >
          <div>
            <label
              htmlFor="forgot-email"
              className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
            >
              Email аккаунта <span className="text-[#136045]">*</span>
            </label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.ru"
              className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
            />
          </div>

          {error && (
            <p className="typo-body-sm text-red-700 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={submitting}
              className="gap-2"
            >
              <Mail className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Отправить ссылку</span>
            </Button>

            <AppLink
              to="/login"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#4B544F] hover:text-[#136045] transition-colors"
            >
              ← Вернуться ко входу
            </AppLink>
          </div>

          {submittedState && (
            <div
              className="mt-4 p-4 bg-[#E7EAE4] border border-[#136045]/45 flex items-start gap-3"
              role="status"
            >
              <CheckCircle2
                className="w-5 h-5 text-[#136045] shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
              <div className="space-y-1.5">
                <p className="typo-body-sm font-semibold text-[#202623]">
                  {submittedState.message}
                </p>
                {!submittedState.smtpConfigured && (
                  <p className="text-xs text-[#4B544F] leading-relaxed">
                    Почтовый сервер Beget SMTP ещё не подключён в текущем окружении — отправка
                    писем заработает автоматически после настройки переменных почты при публикации.
                  </p>
                )}
              </div>
            </div>
          )}
        </form>
      </div>
    </SectionContainer>
  );
};
