import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  KeyRound,
  LogOut,
  MessageSquareText,
  Plus,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { ThreadMessages } from '../components/portal/ThreadMessages';
import { ProductSelect } from '../components/ui/ProductSelect';
import { PRODUCTS } from '../data/products';
import { useAuth } from '../context/AuthContext';
import {
  formatPortalDate,
  INQUIRY_STATUS_LABELS,
  INQUIRY_STATUS_STYLES,
  INQUIRY_TYPE_LABELS,
  MILESTONE_STATUS_LABELS,
  MILESTONE_STATUS_STYLES,
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_STYLES,
  type InquiryType,
  type PortalInquiryDetail,
  type PortalMessage,
  type PortalOverviewData,
  type PortalProject,
} from '../types/portal';

interface CabinetPageProps {
  onNavigate: (path: string) => void;
}

type CabinetTab = 'inquiries' | 'projects' | 'profile';

export const CabinetPage: React.FC<CabinetPageProps> = ({ onNavigate }) => {
  const { user, loading, authFetch, setAuthSession, logout } = useAuth();
  const readyProducts = useMemo(() => PRODUCTS.filter((p) => !p.isCustom), []);

  const [activeTab, setActiveTab] = useState<CabinetTab>('inquiries');
  const [overview, setOverview] = useState<PortalOverviewData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState<boolean>(true);
  const [overviewError, setOverviewError] = useState<string>('');

  // Selected inquiry detail
  const [selectedInquiryId, setSelectedInquiryId] = useState<number | null>(null);
  const [inquiryDetail, setInquiryDetail] = useState<PortalInquiryDetail | null>(null);
  const [inquiryMessages, setInquiryMessages] = useState<PortalMessage[]>([]);
  const [inquiryLoading, setInquiryLoading] = useState<boolean>(false);

  // New inquiry form inside Cabinet
  const [showNewInquiryForm, setShowNewInquiryForm] = useState(false);
  const [newInqType, setNewInqType] = useState<InquiryType>('product');
  const [newInqProductId, setNewInqProductId] = useState<string>(readyProducts[0]?.id || '');
  const [newInqSubject, setNewInqSubject] = useState('');
  const [newInqMessage, setNewInqMessage] = useState('');
  const [newInqError, setNewInqError] = useState('');
  const [creatingInquiry, setCreatingInquiry] = useState(false);

  // Selected project detail
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [projectDetail, setProjectDetail] = useState<PortalProject | null>(null);
  const [projectMessages, setProjectMessages] = useState<PortalMessage[]>([]);
  const [projectLoading, setProjectLoading] = useState<boolean>(false);

  // Milestone decision controls
  const [feedbackMilestoneId, setFeedbackMilestoneId] = useState<number | null>(null);
  const [milestoneFeedbackText, setMilestoneFeedbackText] = useState('');
  const [milestoneActionError, setMilestoneActionError] = useState('');
  const [submittingMilestoneId, setSubmittingMilestoneId] = useState<number | null>(null);

  // Profile & password forms
  const [profileName, setProfileName] = useState('');
  const [profileSecondary, setProfileSecondary] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (!loading && (!user || user.mustChangePassword)) {
      onNavigate('/login');
    }
  }, [loading, user, onNavigate]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileSecondary(user.secondaryContact || '');
    }
  }, [user]);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const response = await authFetch('/api/portal/overview', { method: 'GET' });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        setOverviewError(errData?.error || 'Не удалось загрузить данные кабинета.');
        return;
      }
      const data = (await response.json()) as PortalOverviewData;
      setOverview(data);

      setSelectedInquiryId((prev) => {
        if (prev && data.inquiries.some((i) => i.id === prev)) return prev;
        return data.inquiries[0]?.id ?? null;
      });
      setSelectedProjectId((prev) => {
        if (prev && data.projects.some((p) => p.id === prev)) return prev;
        return data.projects[0]?.id ?? null;
      });
    } catch {
      setOverviewError('Ошибка соединения с сервером.');
    } finally {
      setOverviewLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user && !user.mustChangePassword) {
      void loadOverview();
    }
  }, [user, loadOverview]);

  const loadInquiryDetail = useCallback(
    async (inquiryId: number) => {
      setInquiryLoading(true);
      try {
        const response = await authFetch(`/api/portal/inquiries/${inquiryId}`, { method: 'GET' });
        if (!response.ok) return;
        const data = await response.json();
        setInquiryDetail(data.inquiry as PortalInquiryDetail);
        setInquiryMessages(data.messages as PortalMessage[]);
      } finally {
        setInquiryLoading(false);
      }
    },
    [authFetch],
  );

  useEffect(() => {
    if (selectedInquiryId) {
      void loadInquiryDetail(selectedInquiryId);
    } else {
      setInquiryDetail(null);
      setInquiryMessages([]);
    }
  }, [selectedInquiryId, loadInquiryDetail]);

  const loadProjectDetail = useCallback(
    async (projectId: number) => {
      setProjectLoading(true);
      try {
        const response = await authFetch(`/api/portal/projects/${projectId}`, { method: 'GET' });
        if (!response.ok) return;
        const data = await response.json();
        setProjectDetail(data.project as PortalProject);
        setProjectMessages(data.messages as PortalMessage[]);
      } finally {
        setProjectLoading(false);
      }
    },
    [authFetch],
  );

  useEffect(() => {
    if (selectedProjectId) {
      void loadProjectDetail(selectedProjectId);
    } else {
      setProjectDetail(null);
      setProjectMessages([]);
    }
  }, [selectedProjectId, loadProjectDetail]);

  const handleLogout = async () => {
    await logout();
    onNavigate('/login');
  };

  const handleCreateInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedProd = readyProducts.find((p) => p.id === newInqProductId);
    const computedSubject =
      newInqSubject.trim() ||
      (newInqType === 'product' && selectedProd
        ? `Вопрос по системе: ${selectedProd.name}`
        : newInqType === 'custom'
          ? 'Новый проект под заказ'
          : 'Обращение из личного кабинета');

    if (computedSubject.length < 3) {
      setNewInqError('Укажите тему обращения.');
      return;
    }
    if (newInqMessage.trim().length < 10 || newInqMessage.trim().length > 3000) {
      setNewInqError('Опишите задачу или вопрос (от 10 до 3000 символов).');
      return;
    }

    setNewInqError('');
    setCreatingInquiry(true);
    try {
      const response = await authFetch('/api/portal/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newInqType,
          subject: computedSubject,
          productId: newInqType === 'product' ? newInqProductId : undefined,
          message: newInqMessage.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setNewInqError(data?.error || 'Не удалось создать заявку.');
        return;
      }

      setNewInqSubject('');
      setNewInqMessage('');
      setShowNewInquiryForm(false);
      await loadOverview();
      if (data?.inquiryId) {
        setSelectedInquiryId(Number(data.inquiryId));
      }
    } catch {
      setNewInqError('Ошибка соединения при отправке заявки.');
    } finally {
      setCreatingInquiry(false);
    }
  };

  const handleSendInquiryMessage = async (body: string) => {
    if (!selectedInquiryId) return;
    const response = await authFetch(`/api/portal/inquiries/${selectedInquiryId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || 'Не удалось отправить сообщение.');
    }
    setInquiryMessages((prev) => [...prev, data.message as PortalMessage]);
    void loadOverview();
  };

  const handleSendProjectMessage = async (body: string) => {
    if (!selectedProjectId) return;
    const response = await authFetch(`/api/portal/projects/${selectedProjectId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || 'Не удалось отправить сообщение.');
    }
    setProjectMessages((prev) => [...prev, data.message as PortalMessage]);
    void loadOverview();
  };

  const handleMilestoneDecision = async (
    milestoneId: number,
    decision: 'approve' | 'request_changes',
  ) => {
    if (!projectDetail) return;
    const feedback = milestoneFeedbackText.trim();
    if (decision === 'request_changes' && feedback.length < 5) {
      setMilestoneActionError('Опишите замечания по этапу (минимум 5 символов).');
      return;
    }

    setMilestoneActionError('');
    setSubmittingMilestoneId(milestoneId);
    try {
      const response = await authFetch(
        `/api/portal/projects/${projectDetail.id}/milestones/${milestoneId}/decision`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decision,
            feedback: decision === 'request_changes' ? feedback : '',
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setMilestoneActionError(data?.error || 'Не удалось сохранить решение по этапу.');
        return;
      }

      setProjectDetail(data.project as PortalProject);
      setProjectMessages(data.messages as PortalMessage[]);
      setFeedbackMilestoneId(null);
      setMilestoneFeedbackText('');
      void loadOverview();
    } catch {
      setMilestoneActionError('Ошибка соединения с сервером.');
    } finally {
      setSubmittingMilestoneId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    if (profileName.trim().length < 2 || profileName.trim().length > 120) {
      setProfileError('Укажите имя (от 2 до 120 символов).');
      return;
    }

    setProfileError('');
    setSavingProfile(true);
    try {
      const response = await authFetch('/api/portal/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileName.trim(),
          secondaryContact: profileSecondary.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setProfileError(data?.error || 'Не удалось обновить профиль.');
        return;
      }

      setAuthSession(data.user);
      setProfileSuccess('Контактные данные сохранены.');
    } catch {
      setProfileError('Ошибка соединения с сервером.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSuccess('');

    if (!currentPassword) {
      setPwError('Укажите текущий пароль.');
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      setPwError('Новый пароль должен содержать от 8 до 128 символов.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Новые пароли не совпадают.');
      return;
    }

    setPwError('');
    setSavingPw(true);
    try {
      const response = await authFetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await response.json();
      if (!response.ok) {
        setPwError(data?.error || 'Не удалось обновить пароль.');
        return;
      }

      setAuthSession(data.user, data.sessionToken ?? null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwSuccess('Пароль обновлён. Остальные активные сессии завершены.');
    } catch {
      setPwError('Ошибка соединения с сервером.');
    } finally {
      setSavingPw(false);
    }
  };

  const openLinkedProject = (projectId: number) => {
    setSelectedProjectId(projectId);
    setActiveTab('projects');
  };

  if (loading || !user || user.mustChangePassword) {
    return (
      <SectionContainer paddingY="lg">
        <div className="max-w-lg mx-auto bg-white border border-[#202623]/14 p-8">
          <p className="typo-body-sm text-[#4B544F]">Переход к авторизации…</p>
        </div>
      </SectionContainer>
    );
  }

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      <SectionContainer paddingY="md">
        {/* Top Portal Band */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 border-b border-[#202623]/14">
          <div>
            <span className="rule-accent mb-4" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#136045] block mb-2">
              {user.role === 'admin' ? 'Личный кабинет · режим клиента' : 'Личный кабинет клиента'}
            </span>
            <h1 className="typo-h2 text-[#202623] tracking-tight">{user.name}</h1>
            <p className="typo-body-sm text-[#4B544F] mt-2">
              Логин: <span className="font-semibold text-[#202623]">{user.email}</span>
              {user.secondaryContact ? ` · Доп. контакт: ${user.secondaryContact}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user.role === 'admin' && (
              <Button variant="dark" size="sm" href="/admin" onNavigate={onNavigate} className="gap-2">
                <ShieldCheck className="w-4 h-4 text-[#54CFA3]" strokeWidth={1.75} aria-hidden="true" />
                <span>Кабинет собственника</span>
              </Button>
            )}
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="min-h-[44px] px-4 py-2 border border-[#202623]/20 bg-white text-xs font-bold uppercase tracking-[0.06em] text-[#202623] hover:border-[#136045] hover:text-[#136045] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Выйти</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-[#202623]/14 divide-y sm:divide-y-0 sm:divide-x divide-[#202623]/12 mt-6">
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Мои заявки</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#202623] mt-1 block">
              {overview?.stats.inquiriesCount ?? 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Проекты в работе</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#202623] mt-1 block">
              {overview?.stats.activeProjectsCount ?? 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Этапов на проверке</span>
            <span
              className={`font-mono tabular-nums text-2xl font-bold mt-1 block ${
                (overview?.stats.awaitingApprovalTotal ?? 0) > 0
                  ? 'text-[#136045]'
                  : 'text-[#202623]'
              }`}
            >
              {overview?.stats.awaitingApprovalTotal ?? 0}
            </span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          className="mt-6 flex flex-wrap border-b border-[#202623]/14 gap-2 sm:gap-6"
          role="tablist"
          aria-label="Разделы личного кабинета"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inquiries'}
            onClick={() => setActiveTab('inquiries')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'inquiries'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <MessageSquareText className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Заявки и обсуждения</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'projects'}
            onClick={() => setActiveTab('projects')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'projects'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <FolderKanban className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Проекты и этапы ({overview?.projects.length ?? 0})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            onClick={() => setActiveTab('profile')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <UserIcon className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Профиль и пароль</span>
          </button>
        </div>

        {overviewError && (
          <div className="mt-6 p-4 bg-white border border-red-700/40 text-sm text-red-800" role="alert">
            {overviewError}
          </div>
        )}

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="typo-body-sm text-[#4B544F]">
                История обращений и прямая переписка с командой EMETUM по каждому вопросу.
              </p>
              <button
                type="button"
                onClick={() => setShowNewInquiryForm((prev) => !prev)}
                className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#F3F4F1] text-xs font-bold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 hover:bg-[#136045] transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-[#54CFA3]" strokeWidth={1.85} aria-hidden="true" />
                <span>{showNewInquiryForm ? 'Скрыть форму' : 'Новая заявка'}</span>
              </button>
            </div>

            {showNewInquiryForm && (
              <form
                onSubmit={handleCreateInquiry}
                noValidate
                className="p-6 sm:p-8 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] space-y-5"
              >
                <h2 className="typo-h4 text-[#202623] font-bold">Отправить новую заявку</h2>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(['product', 'custom', 'general'] as const).map((kind) => (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setNewInqType(kind)}
                      className={`min-h-[44px] px-3 py-2 text-xs font-bold uppercase tracking-[0.05em] border transition-colors cursor-pointer ${
                        newInqType === kind
                          ? 'bg-[#202623] border-[#202623] text-[#54CFA3]'
                          : 'bg-[#F3F4F1] border-[#202623]/14 text-[#2C3430] hover:border-[#136045]'
                      }`}
                    >
                      {INQUIRY_TYPE_LABELS[kind]}
                    </button>
                  ))}
                </div>

                {newInqType === 'product' && (
                  <div>
                    <label
                      id="cab-product-label"
                      htmlFor="cab-product-select"
                      className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                    >
                      Интересующий продукт
                    </label>
                    <ProductSelect
                      id="cab-product-select"
                      labelId="cab-product-label"
                      products={readyProducts}
                      value={newInqProductId}
                      onChange={setNewInqProductId}
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="cab-inq-subject"
                    className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                  >
                    Тема обращения
                  </label>
                  <input
                    id="cab-inq-subject"
                    type="text"
                    maxLength={200}
                    value={newInqSubject}
                    onChange={(e) => setNewInqSubject(e.target.value)}
                    placeholder="Например: Расчёт интеграции SKLADIN или бот для заявок"
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cab-inq-msg"
                    className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                  >
                    Описание задачи <span className="text-[#136045]">*</span>
                  </label>
                  <textarea
                    id="cab-inq-msg"
                    rows={4}
                    maxLength={3000}
                    value={newInqMessage}
                    onChange={(e) => setNewInqMessage(e.target.value)}
                    placeholder="Коротко опишите требования, сроки или текущий процесс…"
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm resize-y"
                  />
                </div>

                {newInqError && (
                  <p className="typo-body-sm text-red-700 font-medium" role="alert">
                    {newInqError}
                  </p>
                )}

                <Button type="submit" variant="primary" size="md" isLoading={creatingInquiry}>
                  Отправить заявку →
                </Button>
              </form>
            )}

            {overviewLoading ? (
              <div className="bg-white border border-[#202623]/14 p-8">
                <p className="typo-body-sm text-[#4B544F]">Загружаем заявки…</p>
              </div>
            ) : !overview || overview.inquiries.length === 0 ? (
              <div className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-8 space-y-3">
                <h2 className="typo-h4 text-[#202623] font-bold">Заявок пока нет</h2>
                <p className="typo-body-sm text-[#4B544F] max-w-xl">
                  Нажмите «Новая заявка» выше или перейдите на страницу контактов — обращение сразу
                  появится здесь вместе с перепиской.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Inquiry List */}
                <div className="lg:col-span-4 space-y-2.5">
                  {overview.inquiries.map((inq) => {
                    const isSelected = inq.id === selectedInquiryId;
                    return (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => setSelectedInquiryId(inq.id)}
                        className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#202623]/25 border-l-4 border-l-[#197A59]'
                            : 'bg-white/75 border-[#202623]/12 hover:bg-white hover:border-[#202623]/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono tabular-nums text-xs font-bold text-[#136045]">
                            {inq.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold border ${INQUIRY_STATUS_STYLES[inq.status]}`}
                          >
                            {INQUIRY_STATUS_LABELS[inq.status]}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#202623] line-clamp-2">
                          {inq.subject}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-[#4B544F]">
                          <span className="font-mono tabular-nums">
                            {formatPortalDate(inq.updatedAt)}
                          </span>
                          <span>Сообщений: {inq.messageCount}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Inquiry Thread */}
                <div className="lg:col-span-8 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-6">
                  {inquiryLoading || !inquiryDetail ? (
                    <p className="typo-body-sm text-[#4B544F]">Загрузка переписки…</p>
                  ) : (
                    <>
                      <div className="pb-5 border-b border-[#202623]/12 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono tabular-nums text-sm font-bold text-[#136045]">
                              {inquiryDetail.code}
                            </span>
                            <span className="text-xs font-semibold text-[#4B544F]">
                              {INQUIRY_TYPE_LABELS[inquiryDetail.type]}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-1 text-xs font-semibold border ${INQUIRY_STATUS_STYLES[inquiryDetail.status]}`}
                          >
                            {INQUIRY_STATUS_LABELS[inquiryDetail.status]}
                          </span>
                        </div>

                        <h2 className="typo-h3 text-[#202623] font-bold">
                          {inquiryDetail.subject}
                        </h2>

                        <p className="text-xs text-[#4B544F]">
                          Создана: <span className="font-mono tabular-nums">{formatPortalDate(inquiryDetail.createdAt)}</span>
                        </p>

                        {inquiryDetail.linkedProject && (
                          <div className="p-3.5 bg-[#E7EAE4] border border-[#136045]/40 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="text-xs font-semibold text-[#136045] block">
                                По заявке открыт проект
                              </span>
                              <span className="text-sm font-bold text-[#202623]">
                                {inquiryDetail.linkedProject.code} · {inquiryDetail.linkedProject.title}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openLinkedProject(inquiryDetail.linkedProject!.id)}
                              className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#54CFA3] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#136045] hover:text-white transition-colors cursor-pointer"
                            >
                              Открыть проект →
                            </button>
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#4B544F] mb-3">
                          Обсуждение по заявке
                        </h3>
                        <ThreadMessages
                          messages={inquiryMessages}
                          viewerRole="client"
                          placeholder="Напишите уточнение или ответ команде EMETUM…"
                          onSendMessage={handleSendInquiryMessage}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROJECTS & MILESTONES */}
        {activeTab === 'projects' && (
          <div className="mt-6">
            {overviewLoading ? (
              <div className="bg-white border border-[#202623]/14 p-8">
                <p className="typo-body-sm text-[#4B544F]">Загружаем проекты…</p>
              </div>
            ) : !overview || overview.projects.length === 0 ? (
              <div className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-4">
                <h2 className="typo-h4 text-[#202623] font-bold">Активных проектов пока нет</h2>
                <p className="typo-body-sm text-[#4B544F] max-w-2xl leading-relaxed">
                  После согласования задачи и состава работ по вашей заявке здесь появится рабочий
                  проект с планом этапов, сроками, ссылками на тестовый стенд и перепиской по
                  внедрению.
                </p>
                <div className="pt-1 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setActiveTab('inquiries');
                      setShowNewInquiryForm(true);
                    }}
                  >
                    Создать заявку →
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Project List Sidebar */}
                <div className="lg:col-span-4 space-y-2.5">
                  {overview.projects.map((proj) => {
                    const isSelected = proj.id === selectedProjectId;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setSelectedProjectId(proj.id)}
                        className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#202623]/25 border-l-4 border-l-[#197A59]'
                            : 'bg-white/75 border-[#202623]/12 hover:bg-white hover:border-[#202623]/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono tabular-nums text-xs font-bold text-[#136045]">
                            {proj.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold border ${PROJECT_STATUS_STYLES[proj.status]}`}
                          >
                            {PROJECT_STATUS_LABELS[proj.status]}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-[#202623]">{proj.title}</div>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] text-[#4B544F] mb-1">
                            <span>Готовность этапов</span>
                            <span className="font-mono tabular-nums font-semibold text-[#202623]">
                              {proj.approvedMilestones}/{proj.totalMilestones} ({proj.progressPercent}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#E7EAE4] overflow-hidden">
                            <div
                              className="h-full bg-[#197A59]"
                              style={{ width: `${proj.progressPercent}%` }}
                            />
                          </div>
                        </div>
                        {proj.awaitingClientCount > 0 && (
                          <p className="mt-2.5 text-[11px] font-bold text-[#136045]">
                            На согласовании этапов: {proj.awaitingClientCount}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Project Detail Workspace */}
                <div className="lg:col-span-8 space-y-6">
                  {projectLoading || !projectDetail ? (
                    <div className="bg-white border border-[#202623]/14 p-8">
                      <p className="typo-body-sm text-[#4B544F]">Загрузка проекта…</p>
                    </div>
                  ) : (
                    <>
                      {/* Project Overview Card */}
                      <div className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="font-mono tabular-nums text-sm font-bold text-[#136045]">
                            {projectDetail.code}
                          </span>
                          <span
                            className={`px-2.5 py-1 text-xs font-semibold border ${PROJECT_STATUS_STYLES[projectDetail.status]}`}
                          >
                            {PROJECT_STATUS_LABELS[projectDetail.status]}
                          </span>
                        </div>

                        <div>
                          <h2 className="typo-h3 text-[#202623] font-bold">{projectDetail.title}</h2>
                          {projectDetail.summary && (
                            <p className="typo-body-sm text-[#4B544F] mt-2 leading-relaxed whitespace-pre-line">
                              {projectDetail.summary}
                            </p>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs text-[#4B544F] mb-1.5">
                            <span>Прогресс по плану реализации</span>
                            <span className="font-mono tabular-nums font-bold text-[#202623]">
                              {projectDetail.approvedMilestones} из {projectDetail.totalMilestones} ·{' '}
                              {projectDetail.progressPercent}%
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#E7EAE4]">
                            <div
                              className="h-full bg-[#197A59] transition-all duration-300"
                              style={{ width: `${projectDetail.progressPercent}%` }}
                            />
                          </div>
                        </div>

                        {(projectDetail.stagingUrl || projectDetail.docsUrl) && (
                          <div className="pt-2 flex flex-wrap gap-3">
                            {projectDetail.stagingUrl && (
                              <a
                                href={projectDetail.stagingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 py-2 bg-[#E7EAE4] border border-[#202623]/20 text-xs font-bold uppercase tracking-[0.06em] text-[#202623] hover:border-[#136045] hover:text-[#136045] inline-flex items-center gap-2 transition-colors"
                              >
                                <span>Тестовый стенд</span>
                                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                              </a>
                            )}
                            {projectDetail.docsUrl && (
                              <a
                                href={projectDetail.docsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] px-4 py-2 bg-[#E7EAE4] border border-[#202623]/20 text-xs font-bold uppercase tracking-[0.06em] text-[#202623] hover:border-[#136045] hover:text-[#136045] inline-flex items-center gap-2 transition-colors"
                              >
                                <span>Документация</span>
                                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Milestones Roadmap */}
                      <div className="bg-white border border-[#202623]/14 p-6 sm:p-8 space-y-5">
                        <div>
                          <h3 className="typo-h4 text-[#202623] font-bold">
                            План и этапы реализации
                          </h3>
                          <p className="text-xs text-[#4B544F] mt-1">
                            Этапы со статусом «Требует согласования» вы можете принять или отправить
                            на доработку прямо в кабинете.
                          </p>
                        </div>

                        {milestoneActionError && (
                          <p className="typo-body-sm text-red-700 font-medium" role="alert">
                            {milestoneActionError}
                          </p>
                        )}

                        {projectDetail.milestones.length === 0 ? (
                          <p className="typo-body-sm text-[#4B544F]">
                            Список этапов формируется командой EMETUM.
                          </p>
                        ) : (
                          <div className="divide-y divide-[#202623]/12 border-y border-[#202623]/12">
                            {projectDetail.milestones.map((ms, index) => {
                              const isAwaiting = ms.status === 'awaiting_client';
                              const isFeedbackOpen = feedbackMilestoneId === ms.id;
                              const isBusy = submittingMilestoneId === ms.id;

                              return (
                                <div key={ms.id} className="py-5 space-y-3">
                                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                    <div className="flex items-start gap-3">
                                      <span className="font-mono tabular-nums text-xs font-bold text-[#136045] mt-1">
                                        {String(index + 1).padStart(2, '0')}.
                                      </span>
                                      <div>
                                        <h4 className="text-base font-bold text-[#202623]">
                                          {ms.title}
                                        </h4>
                                        {ms.dueDate && (
                                          <span className="text-xs text-[#4B544F] font-mono tabular-nums block mt-0.5">
                                            Срок: {ms.dueDate}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <span
                                      className={`self-start px-2.5 py-1 text-[11px] font-semibold border shrink-0 ${MILESTONE_STATUS_STYLES[ms.status]}`}
                                    >
                                      {MILESTONE_STATUS_LABELS[ms.status]}
                                    </span>
                                  </div>

                                  {ms.description && (
                                    <p className="typo-body-sm text-[#4B544F] pl-7 leading-relaxed whitespace-pre-line">
                                      {ms.description}
                                    </p>
                                  )}

                                  {ms.clientFeedback && (
                                    <div className="ml-7 p-3 bg-[#F7F8F5] border border-[#202623]/12 text-xs text-[#2C3430]">
                                      <span className="font-semibold text-[#202623]">
                                        Ваш комментарий:{' '}
                                      </span>
                                      {ms.clientFeedback}
                                    </div>
                                  )}

                                  {isAwaiting && (
                                    <div className="pl-7 pt-1 space-y-3">
                                      <div className="flex flex-wrap gap-2.5">
                                        <Button
                                          type="button"
                                          variant="primary"
                                          size="sm"
                                          isLoading={isBusy}
                                          onClick={() => void handleMilestoneDecision(ms.id, 'approve')}
                                        >
                                          Согласовать этап
                                        </Button>

                                        <button
                                          type="button"
                                          disabled={isBusy}
                                          onClick={() => {
                                            setMilestoneActionError('');
                                            setFeedbackMilestoneId(isFeedbackOpen ? null : ms.id);
                                          }}
                                          className="min-h-[40px] px-4 py-2 border border-[#202623]/25 bg-white text-xs font-bold uppercase tracking-[0.06em] text-[#202623] hover:border-[#136045] hover:text-[#136045] transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                          {isFeedbackOpen ? 'Отмена' : 'Нужны доработки'}
                                        </button>
                                      </div>

                                      {isFeedbackOpen && (
                                        <div className="p-4 bg-[#F7F8F5] border border-[#202623]/14 space-y-3">
                                          <label
                                            htmlFor={`ms-feedback-${ms.id}`}
                                            className="block text-xs font-semibold text-[#202623]"
                                          >
                                            Опишите, что нужно скорректировать:
                                          </label>
                                          <textarea
                                            id={`ms-feedback-${ms.id}`}
                                            rows={3}
                                            maxLength={1500}
                                            value={milestoneFeedbackText}
                                            onChange={(e) => setMilestoneFeedbackText(e.target.value)}
                                            placeholder="Укажите конкретные замечания по экрану, расчёту или логике…"
                                            className="w-full px-3 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm resize-y"
                                          />
                                          <Button
                                            type="button"
                                            variant="dark"
                                            size="sm"
                                            isLoading={isBusy}
                                            onClick={() =>
                                              void handleMilestoneDecision(ms.id, 'request_changes')
                                            }
                                          >
                                            Отправить на доработку
                                          </Button>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Project Discussion */}
                      <div className="bg-white border border-[#202623]/14 p-6 sm:p-8 space-y-4">
                        <h3 className="typo-h4 text-[#202623] font-bold">
                          Обсуждение проекта
                        </h3>
                        <ThreadMessages
                          messages={projectMessages}
                          viewerRole="client"
                          placeholder="Напишите вопрос по реализации, доступам или правкам…"
                          onSendMessage={handleSendProjectMessage}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROFILE & SECURITY */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 items-start">
            <form
              onSubmit={handleSaveProfile}
              noValidate
              className="lg:col-span-6 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <UserIcon className="w-4 h-4 text-[#136045]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="typo-h4 text-[#202623] font-bold">Контактные данные</h2>
              </div>

              <div>
                <label className="block typo-body-sm font-semibold text-[#4B544F] mb-1.5">
                  Email (логин для входа)
                </label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full px-4 py-2.5 bg-[#F3F4F1] text-[#4B544F] border border-[#202623]/14 typo-body cursor-not-allowed"
                />
              </div>

              <div>
                <label
                  htmlFor="cabinet-profile-name"
                  className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                >
                  Имя или название компании
                </label>
                <input
                  id="cabinet-profile-name"
                  type="text"
                  maxLength={120}
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                />
              </div>

              <div>
                <label
                  htmlFor="cabinet-profile-secondary"
                  className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                >
                  Telegram или телефон для оперативной связи
                </label>
                <input
                  id="cabinet-profile-secondary"
                  type="text"
                  maxLength={160}
                  value={profileSecondary}
                  onChange={(e) => setProfileSecondary(e.target.value)}
                  placeholder="@username или +7 900 000-00-00"
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                />
              </div>

              {profileError && (
                <p className="typo-body-sm text-red-700 font-medium" role="alert">
                  {profileError}
                </p>
              )}

              {profileSuccess && (
                <div
                  className="p-3 bg-[#E7EAE4] border border-[#136045]/45 flex items-start gap-2.5"
                  role="status"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#136045] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <p className="text-xs text-[#202623] font-medium">{profileSuccess}</p>
                </div>
              )}

              <Button type="submit" variant="primary" size="md" isLoading={savingProfile}>
                Сохранить контакты
              </Button>
            </form>

            <form
              onSubmit={handleChangePassword}
              noValidate
              className="lg:col-span-6 bg-white border border-[#202623]/14 p-6 sm:p-8 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-4 h-4 text-[#136045]" strokeWidth={1.75} aria-hidden="true" />
                <h2 className="typo-h4 text-[#202623] font-bold">Смена пароля</h2>
              </div>

              <div>
                <label
                  htmlFor="cabinet-current-password"
                  className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                >
                  Текущий пароль
                </label>
                <input
                  id="cabinet-current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                />
              </div>

              <div>
                <label
                  htmlFor="cabinet-new-password"
                  className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                >
                  Новый пароль (от 8 символов)
                </label>
                <input
                  id="cabinet-new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                />
              </div>

              <div>
                <label
                  htmlFor="cabinet-confirm-password"
                  className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                >
                  Повтор нового пароля
                </label>
                <input
                  id="cabinet-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body"
                />
              </div>

              {pwError && (
                <p className="typo-body-sm text-red-700 font-medium" role="alert">
                  {pwError}
                </p>
              )}

              {pwSuccess && (
                <div
                  className="p-3 bg-[#E7EAE4] border border-[#136045]/45 flex items-start gap-2.5"
                  role="status"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#136045] shrink-0 mt-0.5" strokeWidth={1.75} />
                  <p className="text-xs text-[#202623] font-medium">{pwSuccess}</p>
                </div>
              )}

              <Button type="submit" variant="dark" size="md" isLoading={savingPw}>
                Обновить пароль
              </Button>
            </form>
          </div>
        )}
      </SectionContainer>
    </div>
  );
};
