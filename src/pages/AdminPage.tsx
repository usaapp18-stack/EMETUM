import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FolderKanban,
  LogOut,
  Mail,
  Plus,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { SectionContainer } from '../components/ui/SectionContainer';
import { Button } from '../components/ui/Button';
import { ThreadMessages } from '../components/portal/ThreadMessages';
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
  type AdminInquiryDetail,
  type AdminOverviewData,
  type AdminProject,
  type InquiryStatus,
  type MilestoneStatus,
  type PortalMessage,
  type ProjectStatus,
} from '../types/portal';

interface AdminPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab = 'inquiries' | 'projects' | 'clients' | 'outbox' | 'settings';
type InquiryFilter = 'all' | 'active' | 'new' | 'converted' | 'closed';

const EMAIL_TEMPLATE_LABELS: Record<string, string> = {
  new_account_inquiry: 'Новая заявка + доступ',
  existing_account_inquiry: 'Новая заявка (сущ. ЛК)',
  password_reset: 'Сброс пароля',
  portal_update: 'Уведомление клиенту',
  owner_new_inquiry: 'Заявка собственнику',
  owner_portal_activity: 'Активность клиента',
};

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const { user, loading, authFetch, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('inquiries');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');

  // Inquiry filters & selection
  const [inquiryFilter, setInquiryFilter] = useState<InquiryFilter>('all');
  const [inquirySearch, setInquirySearch] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState<number | null>(null);
  const [inquiryDetail, setInquiryDetail] = useState<AdminInquiryDetail | null>(null);
  const [inquiryMessages, setInquiryMessages] = useState<PortalMessage[]>([]);
  const [inquiryLoading, setInquiryLoading] = useState(false);
  const [updatingInqStatus, setUpdatingInqStatus] = useState(false);

  // Convert inquiry to project form
  const [showConvertForm, setShowConvertForm] = useState(false);
  const [convertTitle, setConvertTitle] = useState('');
  const [convertSummary, setConvertSummary] = useState('');
  const [convertStagingUrl, setConvertStagingUrl] = useState('');
  const [convertDocsUrl, setConvertDocsUrl] = useState('');
  const [convertMilestones, setConvertMilestones] = useState<
    Array<{ title: string; dueDate: string; description: string }>
  >([
    { title: 'Анализ процесса и архитектура', dueDate: '', description: '' },
    { title: 'Разработка и настройка логики', dueDate: '', description: '' },
    { title: 'Приёмка и запуск в работу', dueDate: '', description: '' },
  ]);
  const [convertError, setConvertError] = useState('');
  const [converting, setConverting] = useState(false);

  // Standalone create project form
  const [showCreateProjectForm, setShowCreateProjectForm] = useState(false);
  const [newProjUserId, setNewProjUserId] = useState<number | ''>('');
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjSummary, setNewProjSummary] = useState('');
  const [newProjStagingUrl, setNewProjStagingUrl] = useState('');
  const [newProjDocsUrl, setNewProjDocsUrl] = useState('');
  const [newProjError, setNewProjError] = useState('');
  const [creatingProject, setCreatingProject] = useState(false);

  // Selected project detail & edit state
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [projectDetail, setProjectDetail] = useState<AdminProject | null>(null);
  const [projectMessages, setProjectMessages] = useState<PortalMessage[]>([]);
  const [projectLoading, setProjectLoading] = useState(false);

  const [editProjTitle, setEditProjTitle] = useState('');
  const [editProjSummary, setEditProjSummary] = useState('');
  const [editProjStatus, setEditProjStatus] = useState<ProjectStatus>('planning');
  const [editProjStagingUrl, setEditProjStagingUrl] = useState('');
  const [editProjDocsUrl, setEditProjDocsUrl] = useState('');
  const [projSaveNotice, setProjSaveNotice] = useState('');
  const [projSaveError, setProjSaveError] = useState('');
  const [savingProj, setSavingProj] = useState(false);

  // Add / edit milestone controls
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDueDate, setMsDueDate] = useState('');
  const [msDescription, setMsDescription] = useState('');
  const [msStatus, setMsStatus] = useState<MilestoneStatus>('pending');
  const [msError, setMsError] = useState('');
  const [addingMs, setAddingMs] = useState(false);

  const [editingMsId, setEditingMsId] = useState<number | null>(null);
  const [editMsTitle, setEditMsTitle] = useState('');
  const [editMsDueDate, setEditMsDueDate] = useState('');
  const [editMsDesc, setEditMsDesc] = useState('');
  const [editMsStatus, setEditMsStatus] = useState<MilestoneStatus>('pending');
  const [confirmDeleteMsId, setConfirmDeleteMsId] = useState<number | null>(null);
  const [busyMsId, setBusyMsId] = useState<number | null>(null);

  // Telegram bot settings state
  const [tgEnabled, setTgEnabled] = useState(false);
  const [tgChatId, setTgChatId] = useState('');
  const [tgBotTokenInput, setTgBotTokenInput] = useState('');
  const [tgSaving, setTgSaving] = useState(false);
  const [tgTesting, setTgTesting] = useState(false);
  const [tgSendingDigest, setTgSendingDigest] = useState(false);
  const [tgNotice, setTgNotice] = useState('');
  const [tgError, setTgError] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      onNavigate('/login');
    }
  }, [loading, user, onNavigate]);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const response = await authFetch('/api/admin/overview', { method: 'GET' });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        setOverviewError(err?.error || 'Не удалось загрузить панель собственника.');
        return;
      }
      const data = (await response.json()) as AdminOverviewData;
      setOverview(data);
      if (data.telegram) {
        setTgEnabled(data.telegram.enabled);
        setTgChatId(data.telegram.chatId);
      }
      setSelectedInquiryId((prev) => {
        if (prev && data.inquiries.some((i) => i.id === prev)) return prev;
        return data.inquiries[0]?.id ?? null;
      });
      setSelectedProjectId((prev) => {
        if (prev && data.projects.some((p) => p.id === prev)) return prev;
        return data.projects[0]?.id ?? null;
      });
      setNewProjUserId((prev) => {
        if (prev && data.clients.some((c) => c.id === prev)) return prev;
        return data.clients[0]?.id ?? '';
      });
    } catch {
      setOverviewError('Ошибка соединения с сервером.');
    } finally {
      setOverviewLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user && user.role === 'admin' && !user.mustChangePassword) {
      void loadOverview();
    }
  }, [user, loadOverview]);

  const loadInquiryDetail = useCallback(
    async (inquiryId: number) => {
      setInquiryLoading(true);
      try {
        const response = await authFetch(`/api/admin/inquiries/${inquiryId}`, { method: 'GET' });
        if (!response.ok) return;
        const data = await response.json();
        const detail = data.inquiry as AdminInquiryDetail;
        setInquiryDetail(detail);
        setInquiryMessages(data.messages as PortalMessage[]);
        setShowConvertForm(false);
        setConvertTitle(detail.subject);
        setConvertSummary(detail.initialMessage);
        setConvertStagingUrl('');
        setConvertDocsUrl('');
        setConvertError('');
      } finally {
        setInquiryLoading(false);
      }
    },
    [authFetch],
  );

  useEffect(() => {
    if (selectedInquiryId && user?.role === 'admin') {
      void loadInquiryDetail(selectedInquiryId);
    } else {
      setInquiryDetail(null);
      setInquiryMessages([]);
    }
  }, [selectedInquiryId, user?.role, loadInquiryDetail]);

  const syncProjectEditFields = (proj: AdminProject) => {
    setEditProjTitle(proj.title);
    setEditProjSummary(proj.summary);
    setEditProjStatus(proj.status);
    setEditProjStagingUrl(proj.stagingUrl);
    setEditProjDocsUrl(proj.docsUrl);
  };

  const loadProjectDetail = useCallback(
    async (projectId: number) => {
      setProjectLoading(true);
      try {
        const response = await authFetch(`/api/admin/projects/${projectId}`, { method: 'GET' });
        if (!response.ok) return;
        const data = await response.json();
        const proj = data.project as AdminProject;
        setProjectDetail(proj);
        setProjectMessages(data.messages as PortalMessage[]);
        syncProjectEditFields(proj);
        setProjSaveNotice('');
        setProjSaveError('');
        setEditingMsId(null);
        setConfirmDeleteMsId(null);
      } finally {
        setProjectLoading(false);
      }
    },
    [authFetch],
  );

  useEffect(() => {
    if (selectedProjectId && user?.role === 'admin') {
      void loadProjectDetail(selectedProjectId);
    } else {
      setProjectDetail(null);
      setProjectMessages([]);
    }
  }, [selectedProjectId, user?.role, loadProjectDetail]);

  const filteredInquiries = useMemo(() => {
    if (!overview) return [];
    const q = inquirySearch.trim().toLowerCase();
    return overview.inquiries.filter((inq) => {
      if (inquiryFilter === 'new' && inq.status !== 'new') return false;
      if (inquiryFilter === 'converted' && inq.status !== 'converted') return false;
      if (inquiryFilter === 'closed' && inq.status !== 'closed') return false;
      if (
        inquiryFilter === 'active' &&
        inq.status !== 'new' &&
        inq.status !== 'in_review' &&
        inq.status !== 'proposal_sent'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        inq.code.toLowerCase().includes(q) ||
        inq.subject.toLowerCase().includes(q) ||
        inq.contactName.toLowerCase().includes(q) ||
        inq.contactEmail.toLowerCase().includes(q)
      );
    });
  }, [overview, inquiryFilter, inquirySearch]);

  const handleLogout = async () => {
    await logout();
    onNavigate('/login');
  };

  const handleInquiryStatusChange = async (nextStatus: InquiryStatus) => {
    if (!inquiryDetail) return;
    setUpdatingInqStatus(true);
    try {
      const response = await authFetch(`/api/admin/inquiries/${inquiryDetail.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) return;
      setInquiryDetail((prev) => (prev ? { ...prev, status: nextStatus } : prev));
      void loadOverview();
    } finally {
      setUpdatingInqStatus(false);
    }
  };

  const handleSendInquiryMessage = async (body: string, isInternal = false) => {
    if (!inquiryDetail) return;
    const response = await authFetch(`/api/admin/inquiries/${inquiryDetail.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body, isInternal }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || 'Не удалось сохранить сообщение.');
    }
    setInquiryMessages((prev) => [...prev, data.message as PortalMessage]);
    if (data.inquiryStatus) {
      setInquiryDetail((prev) => (prev ? { ...prev, status: data.inquiryStatus } : prev));
    }
    void loadOverview();
  };

  const handleConvertToProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryDetail) return;
    if (convertTitle.trim().length < 3) {
      setConvertError('Укажите название проекта (от 3 символов).');
      return;
    }

    setConvertError('');
    setConverting(true);
    try {
      const cleanedMilestones = convertMilestones
        .map((m) => ({
          title: m.title.trim(),
          dueDate: m.dueDate.trim(),
          description: m.description.trim(),
        }))
        .filter((m) => m.title.length >= 2);

      const response = await authFetch(`/api/admin/inquiries/${inquiryDetail.id}/convert-to-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: convertTitle.trim(),
          summary: convertSummary.trim(),
          stagingUrl: convertStagingUrl.trim(),
          docsUrl: convertDocsUrl.trim(),
          milestones: cleanedMilestones,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setConvertError(data?.error || 'Не удалось создать проект по заявке.');
        return;
      }

      const createdProject = data.project as AdminProject;
      await loadOverview();
      setSelectedProjectId(createdProject.id);
      setActiveTab('projects');
    } catch {
      setConvertError('Ошибка соединения с сервером.');
    } finally {
      setConverting(false);
    }
  };

  const handleCreateStandaloneProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjUserId) {
      setNewProjError('Выберите клиента.');
      return;
    }
    if (newProjTitle.trim().length < 3) {
      setNewProjError('Укажите название проекта (от 3 символов).');
      return;
    }

    setNewProjError('');
    setCreatingProject(true);
    try {
      const response = await authFetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: newProjUserId,
          title: newProjTitle.trim(),
          summary: newProjSummary.trim(),
          stagingUrl: newProjStagingUrl.trim(),
          docsUrl: newProjDocsUrl.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setNewProjError(data?.error || 'Не удалось создать проект.');
        return;
      }

      const created = data.project as AdminProject;
      setNewProjTitle('');
      setNewProjSummary('');
      setNewProjStagingUrl('');
      setNewProjDocsUrl('');
      setShowCreateProjectForm(false);
      await loadOverview();
      setSelectedProjectId(created.id);
    } catch {
      setNewProjError('Ошибка соединения с сервером.');
    } finally {
      setCreatingProject(false);
    }
  };

  const handleSaveProjectSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectDetail) return;
    setProjSaveNotice('');
    setProjSaveError('');

    if (editProjTitle.trim().length < 3) {
      setProjSaveError('Название проекта должно содержать от 3 символов.');
      return;
    }

    setSavingProj(true);
    try {
      const response = await authFetch(`/api/admin/projects/${projectDetail.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editProjTitle.trim(),
          summary: editProjSummary.trim(),
          status: editProjStatus,
          stagingUrl: editProjStagingUrl.trim(),
          docsUrl: editProjDocsUrl.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setProjSaveError(data?.error || 'Не удалось обновить проект.');
        return;
      }

      const updated = data.project as AdminProject;
      setProjectDetail(updated);
      syncProjectEditFields(updated);
      setProjSaveNotice('Параметры проекта сохранены.');
      void loadOverview();
    } catch {
      setProjSaveError('Ошибка соединения с сервером.');
    } finally {
      setSavingProj(false);
    }
  };

  const handleSendProjectMessage = async (body: string, isInternal = false) => {
    if (!projectDetail) return;
    const response = await authFetch(`/api/admin/projects/${projectDetail.id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body, isInternal }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || 'Не удалось сохранить сообщение.');
    }
    setProjectMessages((prev) => [...prev, data.message as PortalMessage]);
    void loadOverview();
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectDetail) return;
    if (msTitle.trim().length < 2) {
      setMsError('Укажите название этапа (от 2 символов).');
      return;
    }

    setMsError('');
    setAddingMs(true);
    try {
      const response = await authFetch(`/api/admin/projects/${projectDetail.id}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: msTitle.trim(),
          dueDate: msDueDate.trim(),
          description: msDescription.trim(),
          status: msStatus,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMsError(data?.error || 'Не удалось добавить этап.');
        return;
      }

      setMsTitle('');
      setMsDueDate('');
      setMsDescription('');
      setMsStatus('pending');
      setShowAddMilestone(false);
      await loadProjectDetail(projectDetail.id);
      void loadOverview();
    } catch {
      setMsError('Ошибка соединения с сервером.');
    } finally {
      setAddingMs(false);
    }
  };

  const handleQuickMilestoneStatus = async (milestoneId: number, status: MilestoneStatus) => {
    if (!projectDetail) return;
    setBusyMsId(milestoneId);
    try {
      const response = await authFetch(
        `/api/admin/projects/${projectDetail.id}/milestones/${milestoneId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        },
      );
      if (!response.ok) return;
      await loadProjectDetail(projectDetail.id);
      void loadOverview();
    } finally {
      setBusyMsId(null);
    }
  };

  const startEditMilestone = (ms: AdminProject['milestones'][number]) => {
    setEditingMsId(ms.id);
    setEditMsTitle(ms.title);
    setEditMsDueDate(ms.dueDate);
    setEditMsDesc(ms.description);
    setEditMsStatus(ms.status);
    setConfirmDeleteMsId(null);
  };

  const handleSaveMilestoneEdit = async (milestoneId: number) => {
    if (!projectDetail || editMsTitle.trim().length < 2) return;
    setBusyMsId(milestoneId);
    try {
      const response = await authFetch(
        `/api/admin/projects/${projectDetail.id}/milestones/${milestoneId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editMsTitle.trim(),
            dueDate: editMsDueDate.trim(),
            description: editMsDesc.trim(),
            status: editMsStatus,
          }),
        },
      );
      if (!response.ok) return;
      setEditingMsId(null);
      await loadProjectDetail(projectDetail.id);
      void loadOverview();
    } finally {
      setBusyMsId(null);
    }
  };

  const handleDeleteMilestone = async (milestoneId: number) => {
    if (!projectDetail) return;
    setBusyMsId(milestoneId);
    try {
      const response = await authFetch(
        `/api/admin/projects/${projectDetail.id}/milestones/${milestoneId}`,
        { method: 'DELETE' },
      );
      if (!response.ok) return;
      setConfirmDeleteMsId(null);
      await loadProjectDetail(projectDetail.id);
      void loadOverview();
    } finally {
      setBusyMsId(null);
    }
  };

  const handleSaveTelegramSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setTgNotice('');
    setTgError('');
    setTgSaving(true);
    try {
      const response = await authFetch('/api/admin/telegram', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: tgEnabled,
          chatId: tgChatId.trim(),
          botToken: tgBotTokenInput.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setTgError(data?.error || 'Не удалось сохранить настройки Telegram-бота.');
        return;
      }
      setTgBotTokenInput('');
      setTgNotice('Настройки Telegram-бота сохранены.');
      if (data.telegram) {
        setOverview((prev) => (prev ? { ...prev, telegram: data.telegram } : prev));
        setTgEnabled(Boolean(data.telegram.enabled));
        setTgChatId(data.telegram.chatId || '');
      }
    } catch {
      setTgError('Ошибка соединения с сервером.');
    } finally {
      setTgSaving(false);
    }
  };

  const handleClearTelegramToken = async () => {
    setTgNotice('');
    setTgError('');
    setTgSaving(true);
    try {
      const response = await authFetch('/api/admin/telegram', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: false,
          chatId: tgChatId.trim(),
          clearToken: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setTgError(data?.error || 'Не удалось очистить токен.');
        return;
      }
      setTgBotTokenInput('');
      setTgEnabled(false);
      setTgNotice('Токен бота удалён из настроек.');
      if (data.telegram) {
        setOverview((prev) => (prev ? { ...prev, telegram: data.telegram } : prev));
      }
    } catch {
      setTgError('Ошибка соединения с сервером.');
    } finally {
      setTgSaving(false);
    }
  };

  const handleTestTelegram = async () => {
    setTgNotice('');
    setTgError('');
    setTgTesting(true);
    try {
      const response = await authFetch('/api/admin/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: tgChatId.trim() || undefined,
          botToken: tgBotTokenInput.trim() || undefined,
        }),
      });
      const data = await response.json();
      if (data.telegram) {
        setOverview((prev) => (prev ? { ...prev, telegram: data.telegram } : prev));
      }
      if (!response.ok) {
        setTgError(data?.error || 'Не удалось отправить тестовое сообщение.');
        return;
      }
      setTgNotice('Тестовое сообщение и список открытых задач отправлены в Telegram.');
    } catch {
      setTgError('Ошибка соединения с сервером.');
    } finally {
      setTgTesting(false);
    }
  };

  const handleSendTelegramDigest = async () => {
    setTgNotice('');
    setTgError('');
    setTgSendingDigest(true);
    try {
      const response = await authFetch('/api/admin/telegram/digest', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.telegram) {
        setOverview((prev) => (prev ? { ...prev, telegram: data.telegram } : prev));
      }
      if (!response.ok) {
        setTgError(data?.error || 'Не удалось отправить сводку в Telegram.');
        return;
      }
      setTgNotice('Сводка открытых задач и заявок отправлена в Telegram.');
    } catch {
      setTgError('Ошибка соединения с сервером.');
    } finally {
      setTgSendingDigest(false);
    }
  };

  if (loading || !user) {
    return (
      <SectionContainer paddingY="lg">
        <div className="max-w-lg mx-auto bg-white border border-[#202623]/14 p-8">
          <p className="typo-body-sm text-[#4B544F]">Проверка прав доступа…</p>
        </div>
      </SectionContainer>
    );
  }

  if (user.role !== 'admin') {
    return (
      <SectionContainer paddingY="md">
        <div className="max-w-xl mx-auto bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-[#136045] shrink-0 mt-1" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <h1 className="typo-h3 text-[#202623] font-bold">Доступ ограничен</h1>
              <p className="typo-body-sm text-[#4B544F] mt-2 leading-relaxed">
                Раздел предназначен только для собственника EMETUM. Вы вошли как клиент (
                {user.email}).
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Button variant="primary" size="md" href="/cabinet" onNavigate={onNavigate}>
              Перейти в кабинет клиента →
            </Button>
          </div>
        </div>
      </SectionContainer>
    );
  }

  return (
    <div className="flex flex-col w-full bg-[#F3F4F1] text-[#202623]">
      <SectionContainer paddingY="md">
        {/* Top Owner Header Band */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8 border-b border-[#202623]/14">
          <div>
            <span className="rule-accent mb-4" aria-hidden="true" />
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#136045] mb-2">
              <ShieldCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Панель собственника EMETUM</span>
            </div>
            <h1 className="typo-h2 text-[#202623] tracking-tight">{user.name}</h1>
            <p className="typo-body-sm text-[#4B544F] mt-2">
              Учётная запись администратора: <span className="font-semibold text-[#202623]">{user.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm" href="/cabinet" onNavigate={onNavigate}>
              Профиль и смена пароля
            </Button>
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

        {/* 4-Tile KPI Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#202623]/14 divide-y lg:divide-y-0 lg:divide-x divide-[#202623]/12 mt-6">
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Новые / всего заявок</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#202623] mt-1 block">
              <span className={(overview?.stats.inquiriesNew ?? 0) > 0 ? 'text-[#136045]' : ''}>
                {overview?.stats.inquiriesNew ?? 0}
              </span>
              <span className="text-base text-[#4B544F] font-normal">
                {' '}
                / {overview?.stats.inquiriesTotal ?? 0}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer border-l border-[#202623]/12 lg:border-l-0"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Проекты в работе</span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#202623] mt-1 block">
              {overview?.stats.projectsActive ?? 0}
              <span className="text-base text-[#4B544F] font-normal">
                {' '}
                / {overview?.stats.projectsTotal ?? 0}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">
              На проверке / доработки
            </span>
            <span className="font-mono tabular-nums text-2xl font-bold text-[#202623] mt-1 block">
              {overview?.stats.milestonesAwaitingClient ?? 0}
              <span className="text-base text-amber-800 font-semibold">
                {(overview?.stats.milestonesChangesRequested ?? 0) > 0
                  ? ` · ${overview?.stats.milestonesChangesRequested} прав.`
                  : ''}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('outbox')}
            className="p-5 text-left hover:bg-[#F7F8F5] transition-colors cursor-pointer border-l border-[#202623]/12 lg:border-l-0"
          >
            <span className="text-xs font-semibold text-[#4B544F] block">Клиенты и почта</span>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="font-mono tabular-nums text-2xl font-bold text-[#202623]">
                {overview?.stats.clientsCount ?? 0}
              </span>
              <span className="text-[11px] font-semibold text-[#4B544F]">
                {overview?.smtpConfigured ? 'SMTP подключён' : 'Без SMTP'}
              </span>
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          className="mt-6 flex flex-wrap border-b border-[#202623]/14 gap-2 sm:gap-6"
          role="tablist"
          aria-label="Разделы панели собственника"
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
            <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Заявки ({overview?.inquiries.length ?? 0})</span>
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
            <span>Проекты ({overview?.projects.length ?? 0})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'clients'}
            onClick={() => setActiveTab('clients')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'clients'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Клиенты ({overview?.clients.length ?? 0})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'outbox'}
            onClick={() => setActiveTab('outbox')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'outbox'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <Mail className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Журнал писем ({overview?.outbox.length ?? 0})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'settings'}
            onClick={() => setActiveTab('settings')}
            className={`min-h-[44px] py-3 px-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] inline-flex items-center gap-2 border-b-2 -mb-px transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'border-[#197A59] text-[#202623]'
                : 'border-transparent text-[#4B544F] hover:text-[#202623]'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Настройки и Telegram</span>
          </button>
        </div>

        {overviewError && (
          <div className="mt-6 p-4 bg-white border border-red-700/40 text-sm text-red-800" role="alert">
            {overviewError}
          </div>
        )}

        {/* TAB 1: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Все' },
                    { id: 'new', label: 'Новые' },
                    { id: 'active', label: 'Открытые' },
                    { id: 'converted', label: 'В проекте' },
                    { id: 'closed', label: 'Закрытые' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setInquiryFilter(item.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.05em] border transition-colors cursor-pointer ${
                      inquiryFilter === item.id
                        ? 'bg-[#202623] border-[#202623] text-[#54CFA3]'
                        : 'bg-white border-[#202623]/16 text-[#2C3430] hover:border-[#136045]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <input
                type="search"
                value={inquirySearch}
                onChange={(e) => setInquirySearch(e.target.value)}
                placeholder="Поиск по коду, имени, email или теме…"
                aria-label="Поиск по заявкам"
                className="w-full lg:w-80 px-4 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
              />
            </div>

            {overviewLoading ? (
              <div className="bg-white border border-[#202623]/14 p-8">
                <p className="typo-body-sm text-[#4B544F]">Загрузка входящих заявок…</p>
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-8 space-y-2">
                <h2 className="typo-h4 text-[#202623] font-bold">Заявки не найдены</h2>
                <p className="typo-body-sm text-[#4B544F]">
                  Входящие обращения с форм сайта будут автоматически появляться в этом списке.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-2.5 max-h-[760px] overflow-y-auto pr-1">
                  {filteredInquiries.map((inq) => {
                    const isSelected = inq.id === selectedInquiryId;
                    return (
                      <button
                        key={inq.id}
                        type="button"
                        onClick={() => setSelectedInquiryId(inq.id)}
                        className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-white border-[#202623]/25 border-l-4 border-l-[#197A59]'
                            : 'bg-white/80 border-[#202623]/12 hover:bg-white hover:border-[#202623]/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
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
                        <div className="text-xs text-[#4B544F] mt-1 truncate">
                          {inq.contactName} · {inq.contactEmail}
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

                <div className="lg:col-span-8 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-6">
                  {inquiryLoading || !inquiryDetail ? (
                    <p className="typo-body-sm text-[#4B544F]">Загрузка заявки…</p>
                  ) : (
                    <>
                      <div className="pb-5 border-b border-[#202623]/12 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono tabular-nums text-sm font-bold text-[#136045]">
                              {inquiryDetail.code}
                            </span>
                            <span className="text-xs font-semibold text-[#4B544F]">
                              {INQUIRY_TYPE_LABELS[inquiryDetail.type]}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <label
                              htmlFor="admin-inq-status"
                              className="text-xs font-semibold text-[#4B544F]"
                            >
                              Статус:
                            </label>
                            <select
                              id="admin-inq-status"
                              disabled={updatingInqStatus}
                              value={inquiryDetail.status}
                              onChange={(e) =>
                                void handleInquiryStatusChange(e.target.value as InquiryStatus)
                              }
                              className="min-h-[40px] px-3 py-1.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 text-xs font-semibold focus:outline-none focus:border-[#136045]"
                            >
                              {(Object.keys(INQUIRY_STATUS_LABELS) as InquiryStatus[]).map((st) => (
                                <option key={st} value={st}>
                                  {INQUIRY_STATUS_LABELS[st]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <h2 className="typo-h3 text-[#202623] font-bold">
                            {inquiryDetail.subject}
                          </h2>
                          <p className="typo-body-sm text-[#4B544F] mt-1">
                            Клиент: <strong className="text-[#202623]">{inquiryDetail.contactName}</strong>{' '}
                            · {inquiryDetail.contactEmail}
                            {inquiryDetail.secondaryContact
                              ? ` · ${inquiryDetail.secondaryContact}`
                              : ''}
                          </p>
                          <p className="text-xs text-[#4B544F] mt-1 font-mono tabular-nums">
                            Создана: {formatPortalDate(inquiryDetail.createdAt)}
                          </p>
                        </div>

                        {inquiryDetail.linkedProject ? (
                          <div className="p-3.5 bg-[#E7EAE4] border border-[#136045]/40 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="text-xs font-semibold text-[#136045] block">
                                Открыт проект по заявке
                              </span>
                              <span className="text-sm font-bold text-[#202623]">
                                {inquiryDetail.linkedProject.code} · {inquiryDetail.linkedProject.title}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProjectId(inquiryDetail.linkedProject!.id);
                                setActiveTab('projects');
                              }}
                              className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#54CFA3] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#136045] hover:text-white transition-colors cursor-pointer"
                            >
                              Перейти к проекту →
                            </button>
                          </div>
                        ) : (
                          <div>
                            <button
                              type="button"
                              onClick={() => setShowConvertForm((prev) => !prev)}
                              className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#F3F4F1] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#136045] transition-colors inline-flex items-center gap-2 cursor-pointer"
                            >
                              <FolderKanban
                                className="w-4 h-4 text-[#54CFA3]"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span>
                                {showConvertForm
                                  ? 'Скрыть создание проекта'
                                  : 'Перевести заявку в проект'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>

                      {showConvertForm && !inquiryDetail.linkedProject && (
                        <form
                          onSubmit={handleConvertToProject}
                          noValidate
                          className="p-5 bg-[#F7F8F5] border border-[#202623]/16 space-y-4"
                        >
                          <h3 className="typo-h4 text-[#202623] font-bold">
                            Новый проект из заявки {inquiryDetail.code}
                          </h3>

                          <div>
                            <label
                              htmlFor="conv-title"
                              className="block text-xs font-semibold text-[#202623] mb-1"
                            >
                              Название проекта <span className="text-[#136045]">*</span>
                            </label>
                            <input
                              id="conv-title"
                              type="text"
                              maxLength={200}
                              value={convertTitle}
                              onChange={(e) => setConvertTitle(e.target.value)}
                              className="w-full px-3 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="conv-summary"
                              className="block text-xs font-semibold text-[#202623] mb-1"
                            >
                              Резюме и рамки задачи (видно клиенту)
                            </label>
                            <textarea
                              id="conv-summary"
                              rows={3}
                              maxLength={2000}
                              value={convertSummary}
                              onChange={(e) => setConvertSummary(e.target.value)}
                              className="w-full px-3 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm resize-y"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label
                                htmlFor="conv-staging"
                                className="block text-xs font-semibold text-[#202623] mb-1"
                              >
                                Ссылка на тестовый стенд (необязательно)
                              </label>
                              <input
                                id="conv-staging"
                                type="url"
                                value={convertStagingUrl}
                                onChange={(e) => setConvertStagingUrl(e.target.value)}
                                placeholder="https://demo.emetum.ru/..."
                                className="w-full px-3 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="conv-docs"
                                className="block text-xs font-semibold text-[#202623] mb-1"
                              >
                                Ссылка на документацию (необязательно)
                              </label>
                              <input
                                id="conv-docs"
                                type="url"
                                value={convertDocsUrl}
                                onChange={(e) => setConvertDocsUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3 py-2 bg-white text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#202623]">
                                Начальные этапы плана
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setConvertMilestones((prev) => [
                                    ...prev,
                                    { title: '', dueDate: '', description: '' },
                                  ])
                                }
                                className="text-xs font-bold text-[#136045] hover:text-[#183B2E] cursor-pointer"
                              >
                                + Добавить этап
                              </button>
                            </div>

                            {convertMilestones.map((ms, idx) => (
                              <div
                                key={idx}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                              >
                                <input
                                  type="text"
                                  placeholder={`Этап ${idx + 1}`}
                                  value={ms.title}
                                  onChange={(e) =>
                                    setConvertMilestones((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, title: e.target.value } : item,
                                      ),
                                    )
                                  }
                                  className="sm:col-span-7 px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                />
                                <input
                                  type="text"
                                  placeholder="Срок (напр. 15.12)"
                                  value={ms.dueDate}
                                  onChange={(e) =>
                                    setConvertMilestones((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, dueDate: e.target.value } : item,
                                      ),
                                    )
                                  }
                                  className="sm:col-span-4 px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                />
                                <button
                                  type="button"
                                  aria-label="Убрать этап"
                                  onClick={() =>
                                    setConvertMilestones((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="sm:col-span-1 min-h-[36px] flex items-center justify-center text-[#4B544F] hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                </button>
                              </div>
                            ))}
                          </div>

                          {convertError && (
                            <p className="text-xs text-red-700 font-medium" role="alert">
                              {convertError}
                            </p>
                          )}

                          <Button type="submit" variant="primary" size="md" isLoading={converting}>
                            Открыть проект и уведомить клиента →
                          </Button>
                        </form>
                      )}

                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-[#4B544F] mb-3">
                          Переписка и внутренние заметки
                        </h3>
                        <ThreadMessages
                          messages={inquiryMessages}
                          viewerRole="admin"
                          allowInternalNotes={true}
                          placeholder="Напишите ответ клиенту…"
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

        {/* TAB 2: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="typo-body-sm text-[#4B544F]">
                Управление ходом реализации, этапами согласования, ссылками и комментариями.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateProjectForm((prev) => !prev)}
                className="min-h-[44px] px-4 py-2 bg-[#202623] text-[#F3F4F1] text-xs font-bold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 hover:bg-[#136045] transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-[#54CFA3]" strokeWidth={1.85} aria-hidden="true" />
                <span>{showCreateProjectForm ? 'Скрыть форму' : 'Новый проект'}</span>
              </button>
            </div>

            {showCreateProjectForm && (
              <form
                onSubmit={handleCreateStandaloneProject}
                noValidate
                className="p-6 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] space-y-4"
              >
                <h2 className="typo-h4 text-[#202623] font-bold">Создать проект для клиента</h2>
                {!overview || overview.clients.length === 0 ? (
                  <p className="typo-body-sm text-[#4B544F]">
                    Список клиентов пока пуст — клиентские аккаунты создаются автоматически при
                    отправке заявок.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="new-proj-client"
                          className="block text-xs font-semibold text-[#202623] mb-1.5"
                        >
                          Клиент <span className="text-[#136045]">*</span>
                        </label>
                        <select
                          id="new-proj-client"
                          value={newProjUserId}
                          onChange={(e) => setNewProjUserId(Number(e.target.value))}
                          className="w-full min-h-[44px] px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 typo-body-sm"
                        >
                          {overview.clients.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.email})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="new-proj-title"
                          className="block text-xs font-semibold text-[#202623] mb-1.5"
                        >
                          Название проекта <span className="text-[#136045]">*</span>
                        </label>
                        <input
                          id="new-proj-title"
                          type="text"
                          maxLength={200}
                          value={newProjTitle}
                          onChange={(e) => setNewProjTitle(e.target.value)}
                          placeholder="Например: Портал учёта смен и ФОТ"
                          className="w-full px-3 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 typo-body-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="new-proj-summary"
                        className="block text-xs font-semibold text-[#202623] mb-1.5"
                      >
                        Описание проекта
                      </label>
                      <textarea
                        id="new-proj-summary"
                        rows={3}
                        maxLength={2000}
                        value={newProjSummary}
                        onChange={(e) => setNewProjSummary(e.target.value)}
                        className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 typo-body-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="new-proj-staging"
                          className="block text-xs font-semibold text-[#202623] mb-1.5"
                        >
                          Тестовый стенд URL
                        </label>
                        <input
                          id="new-proj-staging"
                          type="url"
                          value={newProjStagingUrl}
                          onChange={(e) => setNewProjStagingUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 typo-body-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="new-proj-docs"
                          className="block text-xs font-semibold text-[#202623] mb-1.5"
                        >
                          Документация URL
                        </label>
                        <input
                          id="new-proj-docs"
                          type="url"
                          value={newProjDocsUrl}
                          onChange={(e) => setNewProjDocsUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 typo-body-sm"
                        />
                      </div>
                    </div>

                    {newProjError && (
                      <p className="text-xs text-red-700 font-medium" role="alert">
                        {newProjError}
                      </p>
                    )}

                    <Button type="submit" variant="primary" size="md" isLoading={creatingProject}>
                      Создать проект →
                    </Button>
                  </>
                )}
              </form>
            )}

            {overviewLoading ? (
              <div className="bg-white border border-[#202623]/14 p-8">
                <p className="typo-body-sm text-[#4B544F]">Загрузка проектов…</p>
              </div>
            ) : !overview || overview.projects.length === 0 ? (
              <div className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-8 space-y-2">
                <h2 className="typo-h4 text-[#202623] font-bold">Проектов пока нет</h2>
                <p className="typo-body-sm text-[#4B544F]">
                  Откройте любую заявку и нажмите «Перевести заявку в проект», либо создайте проект
                  кнопкой выше.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Project Sidebar */}
                <div className="lg:col-span-4 space-y-2.5 max-h-[820px] overflow-y-auto pr-1">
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
                            : 'bg-white/80 border-[#202623]/12 hover:bg-white hover:border-[#202623]/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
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
                        <div className="text-xs text-[#4B544F] mt-1 truncate">
                          {proj.clientName} · {proj.clientEmail}
                        </div>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] text-[#4B544F] mb-1">
                            <span>Этапы</span>
                            <span className="font-mono tabular-nums font-semibold text-[#202623]">
                              {proj.approvedMilestones}/{proj.totalMilestones} ({proj.progressPercent}%)
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-[#E7EAE4]">
                            <div
                              className="h-full bg-[#197A59]"
                              style={{ width: `${proj.progressPercent}%` }}
                            />
                          </div>
                        </div>
                        {proj.changesRequestedCount > 0 && (
                          <p className="mt-2 text-[11px] font-bold text-amber-800">
                            Запрошены доработки: {proj.changesRequestedCount}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Project Editor + Roadmap + Discussion */}
                <div className="lg:col-span-8 space-y-6">
                  {projectLoading || !projectDetail ? (
                    <div className="bg-white border border-[#202623]/14 p-8">
                      <p className="typo-body-sm text-[#4B544F]">Загрузка проекта…</p>
                    </div>
                  ) : (
                    <>
                      {/* Project Metadata Form */}
                      <form
                        onSubmit={handleSaveProjectSettings}
                        noValidate
                        className="bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="font-mono tabular-nums text-sm font-bold text-[#136045]">
                              {projectDetail.code}
                            </span>
                            <p className="text-xs text-[#4B544F] mt-0.5">
                              Клиент: <strong className="text-[#202623]">{projectDetail.clientName}</strong>{' '}
                              ({projectDetail.clientEmail})
                            </p>
                          </div>

                          {(projectDetail.stagingUrl || projectDetail.docsUrl) && (
                            <div className="flex flex-wrap gap-2">
                              {projectDetail.stagingUrl && (
                                <a
                                  href={projectDetail.stagingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[36px] px-3 py-1 bg-[#E7EAE4] border border-[#202623]/20 text-xs font-semibold text-[#202623] hover:text-[#136045] inline-flex items-center gap-1.5"
                                >
                                  <span>Стенд</span>
                                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </a>
                              )}
                              {projectDetail.docsUrl && (
                                <a
                                  href={projectDetail.docsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[36px] px-3 py-1 bg-[#E7EAE4] border border-[#202623]/20 text-xs font-semibold text-[#202623] hover:text-[#136045] inline-flex items-center gap-1.5"
                                >
                                  <span>Документация</span>
                                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </a>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                          <div className="sm:col-span-8">
                            <label
                              htmlFor="edit-proj-title"
                              className="block text-xs font-semibold text-[#202623] mb-1.5"
                            >
                              Название проекта
                            </label>
                            <input
                              id="edit-proj-title"
                              type="text"
                              maxLength={200}
                              value={editProjTitle}
                              onChange={(e) => setEditProjTitle(e.target.value)}
                              className="w-full px-3 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label
                              htmlFor="edit-proj-status"
                              className="block text-xs font-semibold text-[#202623] mb-1.5"
                            >
                              Статус проекта
                            </label>
                            <select
                              id="edit-proj-status"
                              value={editProjStatus}
                              onChange={(e) => setEditProjStatus(e.target.value as ProjectStatus)}
                              className="w-full min-h-[44px] px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] text-xs font-semibold"
                            >
                              {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map((st) => (
                                <option key={st} value={st}>
                                  {PROJECT_STATUS_LABELS[st]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="edit-proj-summary"
                            className="block text-xs font-semibold text-[#202623] mb-1.5"
                          >
                            Описание и текущие вводные
                          </label>
                          <textarea
                            id="edit-proj-summary"
                            rows={3}
                            maxLength={2000}
                            value={editProjSummary}
                            onChange={(e) => setEditProjSummary(e.target.value)}
                            className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm resize-y"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="edit-proj-staging"
                              className="block text-xs font-semibold text-[#202623] mb-1.5"
                            >
                              Тестовый стенд URL
                            </label>
                            <input
                              id="edit-proj-staging"
                              type="url"
                              value={editProjStagingUrl}
                              onChange={(e) => setEditProjStagingUrl(e.target.value)}
                              placeholder="https://..."
                              className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="edit-proj-docs"
                              className="block text-xs font-semibold text-[#202623] mb-1.5"
                            >
                              Документация URL
                            </label>
                            <input
                              id="edit-proj-docs"
                              type="url"
                              value={editProjDocsUrl}
                              onChange={(e) => setEditProjDocsUrl(e.target.value)}
                              placeholder="https://..."
                              className="w-full px-3 py-2 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] typo-body-sm"
                            />
                          </div>
                        </div>

                        {projSaveError && (
                          <p className="text-xs text-red-700 font-medium" role="alert">
                            {projSaveError}
                          </p>
                        )}

                        {projSaveNotice && (
                          <div
                            className="p-3 bg-[#E7EAE4] border border-[#136045]/45 flex items-center gap-2"
                            role="status"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#136045]" strokeWidth={1.75} />
                            <span className="text-xs font-medium text-[#202623]">{projSaveNotice}</span>
                          </div>
                        )}

                        <Button type="submit" variant="dark" size="sm" isLoading={savingProj}>
                          Сохранить параметры проекта
                        </Button>
                      </form>

                      {/* Milestones Builder */}
                      <div className="bg-white border border-[#202623]/14 p-6 sm:p-8 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <h3 className="typo-h4 text-[#202623] font-bold">
                              Этапы реализации ({projectDetail.approvedMilestones}/
                              {projectDetail.totalMilestones})
                            </h3>
                            <p className="text-xs text-[#4B544F] mt-0.5">
                              Перевод этапа в статус «Требует согласования» открывает клиенту кнопки
                              приёмки и отправляет уведомление на email.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setShowAddMilestone((prev) => !prev)}
                            className="min-h-[40px] px-3.5 py-2 bg-[#E7EAE4] border border-[#202623]/20 text-xs font-bold uppercase tracking-[0.05em] text-[#202623] hover:border-[#136045] hover:text-[#136045] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>{showAddMilestone ? 'Скрыть' : 'Добавить этап'}</span>
                          </button>
                        </div>

                        {showAddMilestone && (
                          <form
                            onSubmit={handleAddMilestone}
                            noValidate
                            className="p-4 bg-[#F7F8F5] border border-[#202623]/14 space-y-3"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                              <div className="sm:col-span-6">
                                <label
                                  htmlFor="add-ms-title"
                                  className="block text-xs font-semibold text-[#202623] mb-1"
                                >
                                  Название этапа <span className="text-[#136045]">*</span>
                                </label>
                                <input
                                  id="add-ms-title"
                                  type="text"
                                  maxLength={180}
                                  value={msTitle}
                                  onChange={(e) => setMsTitle(e.target.value)}
                                  className="w-full px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <label
                                  htmlFor="add-ms-due"
                                  className="block text-xs font-semibold text-[#202623] mb-1"
                                >
                                  Срок
                                </label>
                                <input
                                  id="add-ms-due"
                                  type="text"
                                  maxLength={60}
                                  value={msDueDate}
                                  onChange={(e) => setMsDueDate(e.target.value)}
                                  placeholder="Напр. 20.12"
                                  className="w-full px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <label
                                  htmlFor="add-ms-status"
                                  className="block text-xs font-semibold text-[#202623] mb-1"
                                >
                                  Статус
                                </label>
                                <select
                                  id="add-ms-status"
                                  value={msStatus}
                                  onChange={(e) => setMsStatus(e.target.value as MilestoneStatus)}
                                  className="w-full min-h-[38px] px-2.5 py-1.5 bg-white border border-[#202623]/20 text-xs font-semibold text-[#202623]"
                                >
                                  {(Object.keys(MILESTONE_STATUS_LABELS) as MilestoneStatus[]).map(
                                    (st) => (
                                      <option key={st} value={st}>
                                        {MILESTONE_STATUS_LABELS[st]}
                                      </option>
                                    ),
                                  )}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="add-ms-desc"
                                className="block text-xs font-semibold text-[#202623] mb-1"
                              >
                                Что входит в этап
                              </label>
                              <textarea
                                id="add-ms-desc"
                                rows={2}
                                maxLength={1500}
                                value={msDescription}
                                onChange={(e) => setMsDescription(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                              />
                            </div>

                            {msError && (
                              <p className="text-xs text-red-700 font-medium" role="alert">
                                {msError}
                              </p>
                            )}

                            <Button type="submit" variant="primary" size="sm" isLoading={addingMs}>
                              Сохранить этап
                            </Button>
                          </form>
                        )}

                        {projectDetail.milestones.length === 0 ? (
                          <p className="typo-body-sm text-[#4B544F]">
                            Этапы пока не добавлены. Нажмите «Добавить этап» выше.
                          </p>
                        ) : (
                          <div className="divide-y divide-[#202623]/12 border-y border-[#202623]/12">
                            {projectDetail.milestones.map((ms, idx) => {
                              const isEditing = editingMsId === ms.id;
                              const isDeleting = confirmDeleteMsId === ms.id;
                              const isBusy = busyMsId === ms.id;

                              return (
                                <div key={ms.id} className="py-4 space-y-3">
                                  {isEditing ? (
                                    <div className="p-4 bg-[#F7F8F5] border border-[#202623]/14 space-y-3">
                                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                        <input
                                          type="text"
                                          value={editMsTitle}
                                          onChange={(e) => setEditMsTitle(e.target.value)}
                                          className="sm:col-span-6 px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                        />
                                        <input
                                          type="text"
                                          placeholder="Срок"
                                          value={editMsDueDate}
                                          onChange={(e) => setEditMsDueDate(e.target.value)}
                                          className="sm:col-span-3 px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                        />
                                        <select
                                          value={editMsStatus}
                                          onChange={(e) =>
                                            setEditMsStatus(e.target.value as MilestoneStatus)
                                          }
                                          className="sm:col-span-3 px-2.5 py-2 bg-white border border-[#202623]/20 text-xs font-semibold text-[#202623]"
                                        >
                                          {(
                                            Object.keys(
                                              MILESTONE_STATUS_LABELS,
                                            ) as MilestoneStatus[]
                                          ).map((st) => (
                                            <option key={st} value={st}>
                                              {MILESTONE_STATUS_LABELS[st]}
                                            </option>
                                          ))}
                                        </select>
                                      </div>

                                      <textarea
                                        rows={2}
                                        value={editMsDesc}
                                        onChange={(e) => setEditMsDesc(e.target.value)}
                                        className="w-full px-3 py-2 bg-white border border-[#202623]/20 text-xs text-[#202623]"
                                      />

                                      <div className="flex flex-wrap gap-2">
                                        <Button
                                          type="button"
                                          variant="primary"
                                          size="sm"
                                          isLoading={isBusy}
                                          onClick={() => void handleSaveMilestoneEdit(ms.id)}
                                        >
                                          Сохранить
                                        </Button>
                                        <button
                                          type="button"
                                          onClick={() => setEditingMsId(null)}
                                          className="min-h-[40px] px-3 py-1.5 border border-[#202623]/20 bg-white text-xs font-semibold text-[#4B544F] hover:text-[#202623] cursor-pointer"
                                        >
                                          Отмена
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                          <span className="font-mono tabular-nums text-xs font-bold text-[#136045] mt-1">
                                            {String(idx + 1).padStart(2, '0')}.
                                          </span>
                                          <div>
                                            <h4 className="text-sm font-bold text-[#202623]">
                                              {ms.title}
                                            </h4>
                                            {ms.dueDate && (
                                              <span className="font-mono tabular-nums text-xs text-[#4B544F] block mt-0.5">
                                                Срок: {ms.dueDate}
                                              </span>
                                            )}
                                          </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                          <select
                                            aria-label={`Статус этапа ${ms.title}`}
                                            disabled={isBusy}
                                            value={ms.status}
                                            onChange={(e) =>
                                              void handleQuickMilestoneStatus(
                                                ms.id,
                                                e.target.value as MilestoneStatus,
                                              )
                                            }
                                            className={`min-h-[36px] px-2.5 py-1 text-[11px] font-semibold border focus:outline-none ${MILESTONE_STATUS_STYLES[ms.status]}`}
                                          >
                                            {(
                                              Object.keys(
                                                MILESTONE_STATUS_LABELS,
                                              ) as MilestoneStatus[]
                                            ).map((st) => (
                                              <option key={st} value={st}>
                                                {MILESTONE_STATUS_LABELS[st]}
                                              </option>
                                            ))}
                                          </select>

                                          <button
                                            type="button"
                                            onClick={() => startEditMilestone(ms)}
                                            className="min-h-[36px] px-2.5 py-1 border border-[#202623]/16 text-xs font-semibold text-[#2C3430] hover:border-[#136045] hover:text-[#136045] cursor-pointer"
                                          >
                                            Изменить
                                          </button>

                                          {isDeleting ? (
                                            <div className="flex items-center gap-1.5">
                                              <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => void handleDeleteMilestone(ms.id)}
                                                className="min-h-[36px] px-2.5 py-1 bg-red-700 text-white text-xs font-bold cursor-pointer"
                                              >
                                                Удалить
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setConfirmDeleteMsId(null)}
                                                className="min-h-[36px] px-2 py-1 text-xs text-[#4B544F] cursor-pointer"
                                              >
                                                Отмена
                                              </button>
                                            </div>
                                          ) : (
                                            <button
                                              type="button"
                                              aria-label={`Удалить этап ${ms.title}`}
                                              onClick={() => setConfirmDeleteMsId(ms.id)}
                                              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#4B544F] hover:text-red-700 cursor-pointer"
                                            >
                                              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                                            </button>
                                          )}
                                        </div>
                                      </div>

                                      {ms.description && (
                                        <p className="typo-body-sm text-[#4B544F] pl-7 whitespace-pre-line">
                                          {ms.description}
                                        </p>
                                      )}

                                      {ms.clientFeedback && (
                                        <div className="ml-7 p-3 bg-amber-50 border border-amber-700/35 text-xs text-amber-950">
                                          <strong>Отзыв клиента: </strong>
                                          {ms.clientFeedback}
                                        </div>
                                      )}
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Project Discussion & Internal Notes */}
                      <div className="bg-white border border-[#202623]/14 p-6 sm:p-8 space-y-4">
                        <h3 className="typo-h4 text-[#202623] font-bold">
                          Обсуждение проекта и внутренние заметки
                        </h3>
                        <ThreadMessages
                          messages={projectMessages}
                          viewerRole="admin"
                          allowInternalNotes={true}
                          placeholder="Напишите сообщение клиенту по проекту…"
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

        {/* TAB 3: CLIENTS */}
        {activeTab === 'clients' && (
          <div className="mt-6 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59]">
            {!overview || overview.clients.length === 0 ? (
              <div className="p-8 space-y-2">
                <h2 className="typo-h4 text-[#202623] font-bold">Клиентов пока нет</h2>
                <p className="typo-body-sm text-[#4B544F]">
                  После первой отправки заявки через сайт здесь отобразится учётная запись клиента.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#202623]/14 bg-[#F7F8F5] text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B544F]">
                      <th className="py-3.5 px-5">Клиент</th>
                      <th className="py-3.5 px-5">Email и контакт</th>
                      <th className="py-3.5 px-5">Пароль</th>
                      <th className="py-3.5 px-5">Заявки / Проекты</th>
                      <th className="py-3.5 px-5">Создан</th>
                      <th className="py-3.5 px-5 text-right">Действие</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202623]/10 text-sm">
                    {overview.clients.map((client) => (
                      <tr key={client.id} className="hover:bg-[#F7F8F5]/60">
                        <td className="py-4 px-5 font-bold text-[#202623]">{client.name}</td>
                        <td className="py-4 px-5">
                          <div className="text-[#202623] font-medium">{client.email}</div>
                          {client.secondaryContact && (
                            <div className="text-xs text-[#4B544F] mt-0.5">
                              {client.secondaryContact}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-5 text-xs font-semibold">
                          {client.mustChangePassword ? (
                            <span className="text-amber-800">Ожидает смены временного</span>
                          ) : (
                            <span className="text-[#136045]">Постоянный установлен</span>
                          )}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-xs text-[#202623]">
                          {client.inquiriesCount} / {client.projectsCount}
                        </td>
                        <td className="py-4 px-5 font-mono tabular-nums text-xs text-[#4B544F]">
                          {formatPortalDate(client.createdAt)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setNewProjUserId(client.id);
                              setShowCreateProjectForm(true);
                              setActiveTab('projects');
                            }}
                            className="min-h-[36px] px-3 py-1.5 border border-[#202623]/20 text-xs font-bold uppercase tracking-[0.05em] text-[#202623] hover:border-[#136045] hover:text-[#136045] cursor-pointer"
                          >
                            + Проект
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: EMAIL OUTBOX */}
        {activeTab === 'outbox' && (
          <div className="mt-6 space-y-4">
            <div className="p-4 sm:p-5 bg-white border border-[#202623]/14 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="typo-body-sm font-bold text-[#202623]">
                  Статус почты Beget SMTP:{' '}
                  <span className={overview?.smtpConfigured ? 'text-[#136045]' : 'text-[#4B544F]'}>
                    {overview?.smtpConfigured ? 'подключена' : 'не настроена'}
                  </span>
                </p>
                <p className="text-xs text-[#4B544F] mt-1">
                  В журнале фиксируются все попытки отправки системных уведомлений без сохранения
                  паролей в открытом виде.
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#202623]/14 overflow-x-auto">
              {!overview || overview.outbox.length === 0 ? (
                <div className="p-8">
                  <p className="typo-body-sm text-[#4B544F]">Записей об отправке писем пока нет.</p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#202623]/14 bg-[#F7F8F5] text-[11px] font-bold uppercase tracking-[0.08em] text-[#4B544F]">
                      <th className="py-3.5 px-5">Дата</th>
                      <th className="py-3.5 px-5">Получатель</th>
                      <th className="py-3.5 px-5">Событие</th>
                      <th className="py-3.5 px-5">Тема письма</th>
                      <th className="py-3.5 px-5">Статус</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202623]/10 text-xs sm:text-sm">
                    {overview.outbox.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F7F8F5]/60">
                        <td className="py-3.5 px-5 font-mono tabular-nums text-xs text-[#4B544F] whitespace-nowrap">
                          {formatPortalDate(item.createdAt)}
                        </td>
                        <td className="py-3.5 px-5 font-medium text-[#202623]">
                          {item.recipientEmail}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#4B544F]">
                          {EMAIL_TEMPLATE_LABELS[item.template] || item.template}
                        </td>
                        <td className="py-3.5 px-5 text-xs text-[#202623]">{item.subject}</td>
                        <td className="py-3.5 px-5 text-xs font-semibold whitespace-nowrap">
                          {item.status === 'sent' && (
                            <span className="text-[#136045]">Отправлено</span>
                          )}
                          {item.status === 'queued_no_smtp' && (
                            <span className="text-[#4B544F]">Ожидает SMTP</span>
                          )}
                          {item.status === 'failed' && (
                            <span className="text-red-700" title={item.errorMessage}>
                              Ошибка отправки
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SETTINGS & TELEGRAM BOT */}
        {activeTab === 'settings' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#202623]/14 border-t-2 border-t-[#197A59] p-6 sm:p-8 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#136045] mb-2">
                  <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Уведомления в Telegram</span>
                </div>
                <h2 className="typo-h3 text-[#202623] font-bold">
                  Настройки Telegram-бота собственника
                </h2>
                <p className="typo-body-sm text-[#4B544F] mt-2 leading-relaxed">
                  Укажите ваш числовой Telegram ID и токен бота от @BotFather. Бот будет присылать
                  сообщения по проектам, входящим заявкам, новым ответам клиентов и актуальный список
                  открытых задач.
                </p>
              </div>

              <form onSubmit={handleSaveTelegramSettings} noValidate className="space-y-5">
                <label className="flex items-start gap-3 p-4 bg-[#F7F8F5] border border-[#202623]/14 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={tgEnabled}
                    onChange={(e) => setTgEnabled(e.target.checked)}
                    className="mt-0.5 w-4 h-4 shrink-0 accent-[#197A59]"
                  />
                  <div>
                    <span className="typo-body-sm font-bold text-[#202623] block">
                      Включить отправку уведомлений в Telegram
                    </span>
                    <span className="text-xs text-[#4B544F] block mt-0.5">
                      Уведомления отправляются сразу при заявках, сообщениях клиентов и изменениях в
                      проектах.
                    </span>
                  </div>
                </label>

                <div>
                  <label
                    htmlFor="admin-tg-chat-id"
                    className="block typo-body-sm font-semibold text-[#202623] mb-1.5"
                  >
                    Ваш Telegram ID (или ID чата) <span className="text-[#136045]">*</span>
                  </label>
                  <input
                    id="admin-tg-chat-id"
                    type="text"
                    inputMode="numeric"
                    maxLength={24}
                    value={tgChatId}
                    onChange={(e) => setTgChatId(e.target.value)}
                    placeholder="Например: 123456789"
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] font-mono text-sm"
                  />
                  <p className="text-xs text-[#4B544F] mt-1.5">
                    Свой ID можно узнать в Telegram через @userinfobot. Не забудьте предварительно
                    нажать /start у вашего бота.
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="admin-tg-bot-token"
                      className="block typo-body-sm font-semibold text-[#202623]"
                    >
                      Токен Telegram-бота
                    </label>
                    {overview?.telegram?.hasBotToken && (
                      <span className="font-mono text-xs font-semibold text-[#136045]">
                        Сохранён: {overview.telegram.botTokenMasked}
                      </span>
                    )}
                  </div>
                  <input
                    id="admin-tg-bot-token"
                    type="password"
                    autoComplete="off"
                    maxLength={160}
                    value={tgBotTokenInput}
                    onChange={(e) => setTgBotTokenInput(e.target.value)}
                    placeholder={
                      overview?.telegram?.hasBotToken
                        ? 'Оставьте пустым, чтобы не менять текущий токен'
                        : '123456789:AAH...'
                    }
                    className="w-full px-4 py-2.5 bg-[#E7EAE4] text-[#202623] border border-[#202623]/20 focus:outline-none focus:border-[#136045] focus:ring-1 focus:ring-[#197A59] font-mono text-sm"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#4B544F]">
                      Токен хранится только на сервере и не отображается в открытом виде.
                    </p>
                    {overview?.telegram?.hasBotToken && (
                      <button
                        type="button"
                        disabled={tgSaving}
                        onClick={() => void handleClearTelegramToken()}
                        className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                      >
                        Очистить токен
                      </button>
                    )}
                  </div>
                </div>

                {tgError && (
                  <p className="typo-body-sm text-red-700 font-medium" role="alert">
                    {tgError}
                  </p>
                )}
                {tgNotice && (
                  <div
                    className="p-3.5 bg-[#E7EAE4] border border-[#136045]/45 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#136045]"
                    role="status"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>{tgNotice}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Button type="submit" variant="primary" size="md" isLoading={tgSaving}>
                    Сохранить настройки
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    isLoading={tgTesting}
                    onClick={() => void handleTestTelegram()}
                  >
                    Проверить связь (тест)
                  </Button>

                  <button
                    type="button"
                    disabled={tgSendingDigest || !overview?.telegram?.configured}
                    onClick={() => void handleSendTelegramDigest()}
                    className="min-h-[44px] px-4 py-2 border border-[#202623]/20 bg-white text-xs font-bold uppercase tracking-[0.06em] text-[#202623] hover:border-[#136045] hover:text-[#136045] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {tgSendingDigest ? 'Отправка…' : 'Отправить сводку задач'}
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white border border-[#202623]/14 p-6 space-y-4">
                <h3 className="typo-h4 text-[#202623] font-bold">Состояние подключения</h3>
                <dl className="space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center justify-between gap-3 py-2 border-b border-[#202623]/10">
                    <dt className="text-[#4B544F]">Статус</dt>
                    <dd
                      className={`font-bold ${
                        overview?.telegram?.configured ? 'text-[#136045]' : 'text-[#4B544F]'
                      }`}
                    >
                      {overview?.telegram?.configured ? 'Подключён и активен' : 'Не активен'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-b border-[#202623]/10">
                    <dt className="text-[#4B544F]">ID получателя</dt>
                    <dd className="font-mono text-[#202623]">
                      {overview?.telegram?.chatId || 'не указан'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-b border-[#202623]/10">
                    <dt className="text-[#4B544F]">Последняя отправка</dt>
                    <dd className="font-mono text-[#202623]">
                      {overview?.telegram?.lastSentAt
                        ? formatPortalDate(overview.telegram.lastSentAt)
                        : 'ещё не было'}
                    </dd>
                  </div>
                </dl>

                {overview?.telegram?.lastError && (
                  <div className="p-3 bg-red-50 border border-red-700/30 text-xs text-red-800">
                    <strong>Последняя ошибка Telegram API:</strong> {overview.telegram.lastError}
                  </div>
                )}
              </div>

              <div className="bg-[#E7EAE4] border border-[#202623]/14 p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#202623]">Что присылает бот</h3>
                <ul className="space-y-2 text-xs text-[#2C3430] leading-relaxed">
                  <li>
                    <strong>1. Кто написал и какой запрос:</strong> новые заявки с сайта и из ЛК, имя,
                    email, доп. контакт, тема и текст сообщения.
                  </li>
                  <li>
                    <strong>2. Всё по проектам:</strong> создание проектов, обновления статусов,
                    сообщения клиентов в переписке, согласование или запрос доработок по этапам.
                  </li>
                  <li>
                    <strong>3. Список открытых задач:</strong> в каждом уведомлении автоматически
                    прикладывается актуальный список открытых этапов проектов и неразобранных заявок.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </SectionContainer>
    </div>
  );
};
