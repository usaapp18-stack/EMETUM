import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { useAuth } from '../context/AuthContext';

interface ResetPasswordPageProps {
  onNavigate: (path: string) => void;
  token?: string;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigate, token }) => {
  const { authFetch, setAuthSession } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const cleanToken = (token || '').trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanToken) {
      setError('Ссылка для восстановления пароля неполная или устарела.');
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      setError('Новый пароль должен содержать от 8 до 128 символов.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await authFetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: cleanToken, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Не удалось обновить пароль. Запросите новую ссылку.');
        return;
      }

      setAuthSession(data.user, data.sessionToken ?? null);
      onNavigate(data.user?.role === 'admin' ? '/admin' : '/cabinet');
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
        <h1 className="typo-h1 text-[#202623] tracking-tight">Новый пароль</h1>
        <p className="typo-subtitle text-[#4B544F] mt-3 leading-relaxed">
          Задайте новый постоянный пароль для входа в личный кабинет EMETUM.
        </p>

        {!cleanToken ? (
          <div className="mt-8 p-6 sm:p-8 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] space-y-4">
            <p className="typo-body-sm text-[#202623]">
              В адресе страницы отсутствует токен восстановления. Перейдите по полной ссылке из
              письма или запросите новую.
            </p>
            <div className="flex flex-wrap gap-4 items-center">
              <Button variant="primary" size="md" href="/forgot-password" onNavigate={onNavigate}>
                Запросить новую ссылку
              </Button>
              <AppLink
                to="/login"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#4B544F] hover:text-[#136045]"
              >
                Ко входу →
              </AppLink>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 p-6 sm:p-9 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-5"
          >
            <div>
              <label
                htmlFor="reset-password"
                className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
              >
                Новый пароль <span className="text-[#136045]">*</span>
              </label>
              <input
                id="reset-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Минимум 8 символов"
                className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
              />
            </div>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
              >
                Повторите пароль <span className="text-[#136045]">*</span>
              </label>
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Повторите новый пароль"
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
                <KeyRound className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Сохранить новый пароль</span>
              </Button>

              <AppLink
                to="/forgot-password"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#4B544F] hover:text-[#136045] transition-colors"
              >
                Запросить ссылку снова
              </AppLink>
            </div>
          </form>
        )}
      </div>
    </SectionContainer>
  );
};
