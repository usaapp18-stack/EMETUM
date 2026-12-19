export type InquiryType = 'product' | 'custom' | 'general';
export type InquiryStatus = 'new' | 'in_review' | 'proposal_sent' | 'converted' | 'closed';
export type ProjectStatus = 'planning' | 'in_progress' | 'review' | 'completed' | 'paused';
export type MilestoneStatus =
  | 'pending'
  | 'in_progress'
  | 'awaiting_client'
  | 'approved'
  | 'changes_requested';

export interface PortalMessage {
  id: number;
  entityType: 'inquiry' | 'project';
  entityId: number;
  authorRole: 'client' | 'admin' | 'system';
  authorName: string;
  body: string;
  isInternal?: boolean;
  createdAt: string;
}

export interface LinkedProjectRef {
  id: number;
  code: string;
  title: string;
  status: ProjectStatus;
}

export interface PortalInquirySummary {
  id: number;
  code: string;
  type: InquiryType;
  subject: string;
  productId: string | null;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage: {
    authorRole: string;
    authorName: string;
    body: string;
    createdAt: string;
  } | null;
  linkedProject: LinkedProjectRef | null;
}

export interface PortalInquiryDetail extends PortalInquirySummary {
  contactName: string;
  contactEmail: string;
  secondaryContact: string;
  initialMessage: string;
}

export interface PortalMilestone {
  id: number;
  projectId: number;
  sortOrder: number;
  title: string;
  description: string;
  status: MilestoneStatus;
  dueDate: string;
  clientFeedback: string;
  updatedAt: string;
}

export interface PortalProject {
  id: number;
  code: string;
  inquiryId: number | null;
  title: string;
  summary: string;
  status: ProjectStatus;
  stagingUrl: string;
  docsUrl: string;
  createdAt: string;
  updatedAt: string;
  totalMilestones: number;
  approvedMilestones: number;
  awaitingClientCount: number;
  progressPercent: number;
  messageCount: number;
  lastMessage: {
    authorRole: string;
    authorName: string;
    body: string;
    createdAt: string;
  } | null;
  milestones: PortalMilestone[];
}

export interface PortalOverviewData {
  inquiries: PortalInquirySummary[];
  projects: PortalProject[];
  stats: {
    inquiriesCount: number;
    activeProjectsCount: number;
    awaitingApprovalTotal: number;
  };
}

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'Новая заявка',
  in_review: 'В разборе',
  proposal_sent: 'Направлено предложение',
  converted: 'Переведена в проект',
  closed: 'Закрыта',
};

export const INQUIRY_STATUS_STYLES: Record<InquiryStatus, string> = {
  new: 'border-[#202623]/25 bg-[#F3F4F1] text-[#202623]',
  in_review: 'border-[#197A59]/35 bg-[#E7EAE4] text-[#136045]',
  proposal_sent: 'border-[#197A59] bg-[#197A59]/10 text-[#136045]',
  converted: 'border-[#202623] bg-[#202623] text-[#54CFA3]',
  closed: 'border-[#202623]/15 bg-[#F7F8F5] text-[#4B544F]',
};

export const INQUIRY_TYPE_LABELS: Record<InquiryType, string> = {
  product: 'Готовый продукт',
  custom: 'Под заказ',
  general: 'Общий вопрос',
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Проектирование',
  in_progress: 'В разработке',
  review: 'На проверке',
  completed: 'Завершён',
  paused: 'На паузе',
};

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  planning: 'border-[#202623]/25 bg-[#F3F4F1] text-[#202623]',
  in_progress: 'border-[#197A59]/45 bg-[#E7EAE4] text-[#136045]',
  review: 'border-[#197A59] bg-[#197A59]/12 text-[#136045]',
  completed: 'border-[#202623] bg-[#202623] text-[#54CFA3]',
  paused: 'border-[#202623]/20 bg-[#F7F8F5] text-[#4B544F]',
};

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  pending: 'Ожидает старта',
  in_progress: 'В работе',
  awaiting_client: 'Требует согласования',
  approved: 'Согласован',
  changes_requested: 'Запрошены доработки',
};

export const MILESTONE_STATUS_STYLES: Record<MilestoneStatus, string> = {
  pending: 'border-[#202623]/20 bg-[#F7F8F5] text-[#4B544F]',
  in_progress: 'border-[#202623]/30 bg-[#E7EAE4] text-[#202623]',
  awaiting_client: 'border-[#197A59] bg-[#197A59]/12 text-[#136045]',
  approved: 'border-[#202623] bg-[#202623] text-[#54CFA3]',
  changes_requested: 'border-amber-700/45 bg-amber-50 text-amber-900',
};

export function formatPortalDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export interface AdminInquirySummary {
  id: number;
  code: string;
  userId: number | null;
  type: InquiryType;
  subject: string;
  productId: string | null;
  status: InquiryStatus;
  contactName: string;
  contactEmail: string;
  secondaryContact: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  linkedProject: LinkedProjectRef | null;
}

export interface AdminInquiryDetail extends AdminInquirySummary {
  initialMessage: string;
}

export interface AdminProject extends PortalProject {
  userId: number;
  clientName: string;
  clientEmail: string;
  clientSecondaryContact: string;
  changesRequestedCount: number;
}

export interface AdminClientSummary {
  id: number;
  email: string;
  name: string;
  secondaryContact: string;
  mustChangePassword: boolean;
  createdAt: string;
  inquiriesCount: number;
  projectsCount: number;
}

export interface EmailOutboxRecord {
  id: number;
  recipientEmail: string;
  template: string;
  subject: string;
  status: 'sent' | 'queued_no_smtp' | 'failed';
  errorMessage: string;
  createdAt: string;
}

export interface TelegramBotSettingsStatus {
  enabled: boolean;
  chatId: string;
  hasBotToken: boolean;
  botTokenMasked: string;
  source: 'admin_panel' | 'env' | 'none';
  configured: boolean;
  lastSentAt: string;
  lastError: string;
  updatedAt: string;
}

export interface AdminOverviewData {
  stats: {
    inquiriesTotal: number;
    inquiriesNew: number;
    inquiriesActive: number;
    projectsTotal: number;
    projectsActive: number;
    milestonesAwaitingClient: number;
    milestonesChangesRequested: number;
    clientsCount: number;
  };
  smtpConfigured: boolean;
  telegram: TelegramBotSettingsStatus;
  inquiries: AdminInquirySummary[];
  projects: AdminProject[];
  clients: AdminClientSummary[];
  outbox: EmailOutboxRecord[];
}

