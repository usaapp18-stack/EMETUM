import React, { useEffect, useState } from 'react';
import { KeyRound, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { AppLink } from '../components/ui/AppLink';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onNavigate: (path: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { user, loading, adminNeedsSetup, authFetch, setAuthSession, refreshSession, logout } =
    useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [submittingLogin, setSubmittingLogin] = useState(false);

  // Forced permanent password change after temporary password login
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changeError, setChangeError] = useState('');
  const [submittingChange, setSubmittingChange] = useState(false);

  // One-time owner setup form (only visible when adminNeedsSetup === true)
  const [showAdminSetup, setShowAdminSetup] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [submittingAdmin, setSubmittingAdmin] = useState(false);

  useEffect(() => {
    if (!loading && user && !user.mustChangePassword) {
      onNavigate(user.role === 'admin' ? '/admin' : '/cabinet');
    }
  }, [loading, user, onNavigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setLoginError('Укажите корректный email.');
      return;
    }
    if (!password) {
      setLoginError('Введите пароль.');
      return;
    }

    setLoginError('');
    setSubmittingLogin(true);
    try {
      const response = await authFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLoginError(data?.error || 'Неверный email или пароль.');
        return;
      }

      setAuthSession(data.user, data.sessionToken ?? null);
      setPassword('');
      if (data.user && !data.user.mustChangePassword) {
        onNavigate(data.user.role === 'admin' ? '/admin' : '/cabinet');
      }
    } catch {
      setLoginError('Ошибка соединения с сервером. Попробуйте позже.');
    } finally {
      setSubmittingLogin(false);
    }
  };

  const handleForcedPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8 || newPassword.length > 128) {
      setChangeError('Пароль должен содержать от 8 до 128 символов.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setChangeError('Пароли не совпадают.');
      return;
    }

    setChangeError('');
    setSubmittingChange(true);
    try {
      const response = await authFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setChangeError(data?.error || 'Не удалось сохранить постоянный пароль.');
        return;
      }

      setAuthSession(data.user, data.sessionToken ?? null);
      setNewPassword('');
      setConfirmNewPassword('');
      onNavigate(data.user?.role === 'admin' ? '/admin' : '/cabinet');
    } catch {
      setChangeError('Ошибка сети при сохранении пароля.');
    } finally {
      setSubmittingChange(false);
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = adminName.trim();
    const trimmedEmail = adminEmail.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setAdminError('Укажите имя (от 2 до 120 символов).');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setAdminError('Укажите корректный email собственника.');
      return;
    }
    if (adminPassword.length < 8 || adminPassword.length > 128) {
      setAdminError('Пароль должен содержать от 8 до 128 символов.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setAdminError('Пароли не совпадают.');
      return;
    }

    setAdminError('');
    setSubmittingAdmin(true);
    try {
      const response = await authFetch('/api/auth/setup-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password: adminPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setAdminError(data?.error || 'Не удалось создать кабинет собственника.');
        return;
      }

      setAuthSession(data.user, data.sessionToken ?? null);
      await refreshSession();
      onNavigate('/admin');
    } catch {
      setAdminError('Ошибка соединения с сервером.');
    } finally {
      setSubmittingAdmin(false);
    }
  };

  if (loading) {
    return (
      <SectionContainer paddingY="lg">
        <div className="max-w-md mx-auto bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-8">
          <p className="typo-body-sm text-[#4B544F]">Проверяем активную сессию…</p>
        </div>
      </SectionContainer>
    );
  }

  if (user && user.mustChangePassword) {
    return (
      <SectionContainer paddingY="md">
        <div className="max-w-lg mx-auto">
          <span className="rule-accent mb-4" aria-hidden="true" />
          <h1 className="typo-h2 text-[#202623] tracking-tight">
            Установите постоянный пароль
          </h1>
          <p className="typo-body-sm text-[#4B544F] mt-3 leading-relaxed">
            Вы вошли по временному паролю для аккаунта{' '}
            <span className="font-semibold text-[#202623]">{user.email}</span>. Чтобы защитить
            переписку и материалы по проектам, задайте личный пароль перед входом в кабинет.
          </p>

          <form
            onSubmit={handleForcedPasswordChange}
            noValidate
            className="mt-6 p-6 sm:p-8 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-5"
          >
            <div>
              <label
                htmlFor="forced-new-password"
                className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
              >
                Новый постоянный пароль <span className="text-[#136045]">*</span>
              </label>
              <input
                id="forced-new-password"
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
                htmlFor="forced-confirm-password"
                className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
              >
                Повторите пароль <span className="text-[#136045]">*</span>
              </label>
              <input
                id="forced-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Повторите новый пароль"
                className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
              />
            </div>

            {changeError && (
              <p className="typo-body-sm text-red-700 font-medium" role="alert">
                {changeError}
              </p>
            )}

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={submittingChange}
                className="gap-2"
              >
                <KeyRound className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Сохранить пароль и войти</span>
              </Button>

              <button
                type="button"
                onClick={() => void logout()}
                className="min-h-[44px] px-2 text-xs font-semibold text-[#4B544F] hover:text-[#202623] transition-colors cursor-pointer text-left sm:text-right"
              >
                Выйти из аккаунта
              </button>
            </div>
          </form>
        </div>
      </SectionContainer>
    );
  }

  if (user) {
    const targetPath = user.role === 'admin' ? '/admin' : '/cabinet';
    return (
      <SectionContainer paddingY="lg">
        <div className="max-w-md mx-auto bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-8 space-y-4">
          <p className="typo-body-sm text-[#4B544F]">Вы авторизованы как {user.email}.</p>
          <Button variant="primary" size="md" href={targetPath} onNavigate={onNavigate}>
            Перейти в кабинет →
          </Button>
        </div>
      </SectionContainer>
    );
  }

  return (
    <SectionContainer paddingY="md">
      <div className="max-w-xl mx-auto">
        <span className="rule-accent mb-4" aria-hidden="true" />
        <h1 className="typo-h1 text-[#202623] tracking-tight">Вход в кабинет</h1>
        <p className="typo-subtitle text-[#4B544F] mt-3 leading-relaxed">
          Просмотр статуса заявок, переписка с командой EMETUM и ход реализации проектов.
        </p>

        <form
          onSubmit={handleLogin}
          noValidate
          className="mt-8 p-6 sm:p-9 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] shadow-[0_14px_34px_rgba(32,38,35,0.06)] space-y-5"
          aria-label="Форма входа в личный кабинет EMETUM"
        >
          <div>
            <label
              htmlFor="login-email"
              className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
            >
              Email <span className="text-[#136045]">*</span>
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.ru"
              className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="login-password"
                className="block typo-body-sm font-semibold text-[#202623]"
              >
                Пароль <span className="text-[#136045]">*</span>
              </label>
              <AppLink
                to="/forgot-password"
                onNavigate={onNavigate}
                className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#136045] hover:text-[#183B2E] transition-colors"
              >
                Забыли пароль?
              </AppLink>
            </div>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите постоянный или временный пароль"
              className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] typo-body"
            />
          </div>

          {loginError && (
            <p className="typo-body-sm text-red-700 font-medium" role="alert">
              {loginError}
            </p>
          )}

          <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={submittingLogin}
              className="w-full sm:w-auto justify-center gap-2"
            >
              <LogIn className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Войти</span>
            </Button>

            <AppLink
              to="/contacts"
              onNavigate={onNavigate}
              className="min-h-[44px] inline-flex items-center text-xs font-semibold text-[#4B544F] hover:text-[#136045] transition-colors"
            >
              Оставить заявку на расчёт →
            </AppLink>
          </div>

          <div className="pt-4 border-t border-[#202623]/12 flex items-start gap-3">
            <Lock className="w-4 h-4 text-[#136045] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
            <p className="text-xs text-[#4B544F] leading-relaxed">
              Доступ для клиентов открывается автоматически после отправки заявки на сайте:
              логин (ваш email) и временный пароль приходят в ответном письме.
            </p>
          </div>
        </form>

        {adminNeedsSetup && (
          <div className="mt-6 bg-[#E7EAE4] border border-[#202623]/14 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="w-5 h-5 text-[#136045] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div>
                  <p className="typo-body-sm font-bold text-[#202623]">
                    Первичная настройка кабинета собственника
                  </p>
                  <p className="text-xs text-[#4B544F] mt-0.5">
                    Аккаунт администратора ещё не зарегистрирован в базе данных.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminSetup((prev) => !prev)}
                className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#F3F4F1] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#136045] transition-colors cursor-pointer shrink-0"
              >
                {showAdminSetup ? 'Скрыть форму' : 'Настроить'}
              </button>
            </div>

            {showAdminSetup && (
              <form
                onSubmit={handleAdminSetup}
                noValidate
                className="mt-5 pt-5 border-t border-[#202623]/14 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="setup-admin-name"
                      className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                    >
                      Имя собственника <span className="text-[#136045]">*</span>
                    </label>
                    <input
                      id="setup-admin-name"
                      type="text"
                      maxLength={120}
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="Ваше имя"
                      className="w-full px-4 py-2.5 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-admin-email"
                      className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                    >
                      Email собственника <span className="text-[#136045]">*</span>
                    </label>
                    <input
                      id="setup-admin-email"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="owner@emetum.ru"
                      className="w-full px-4 py-2.5 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="setup-admin-password"
                      className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                    >
                      Пароль (от 8 символов) <span className="text-[#136045]">*</span>
                    </label>
                    <input
                      id="setup-admin-password"
                      type="password"
                      minLength={8}
                      maxLength={128}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="setup-admin-confirm"
                      className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                    >
                      Повтор пароля <span className="text-[#136045]">*</span>
                    </label>
                    <input
                      id="setup-admin-confirm"
                      type="password"
                      minLength={8}
                      maxLength={128}
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                    />
                  </div>
                </div>

                {adminError && (
                  <p className="typo-body-sm text-red-700 font-medium" role="alert">
                    {adminError}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="dark"
                  size="md"
                  isLoading={submittingAdmin}
                >
                  Создать кабинет собственника
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </SectionContainer>
  );
};
