export type NavSection =
  | 'dashboard'
  | 'projects'
  | 'clients'
  | 'tasks'
  | 'invoices'
  | 'vault'
  | 'reports'
  | 'settings';

export type ProjectCategory = 'All' | 'Web' | 'App' | 'ERP';

export type ProjectType =
  | 'Website'
  | 'Web app'
  | 'Mobile app'
  | 'ERP / Software'
  | 'Other';

export type ProjectStatus = 'On track' | 'In review' | 'Delayed';

export type ProjectPriority = 'High' | 'Medium' | 'Low';

export type PaymentTerms =
  | '100% on delivery'
  | '50% advance + 50% on delivery'
  | 'Milestone-based'
  | 'Monthly';

export type PaymentStatus = 'Paid' | 'Pending' | 'Advance paid' | 'Overdue';

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
  dueDate?: string;
}

export interface ProjectTeamMember {
  id: string;
  name: string;
  initials: string;
  role?: string;
}

export interface ProjectAttachment {
  id: string;
  name: string;
  sizeLabel: string;
  type: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  client: string;
  category: Exclude<ProjectCategory, 'All'>;
  projectType?: ProjectType;
  progress: number;
  startDate?: string;
  deadline: string;
  status: ProjectStatus;
  iconType: 'monitor' | 'globe' | 'smartphone';
  priority: ProjectPriority;
  budget: number;
  collected: number;
  paymentTerms?: PaymentTerms;
  gstEnabled?: boolean;
  clientContact?: string;
  clientPhone?: string;
  clientEmail?: string;
  clientLocation?: string;
  clientCoordinates?: string;
  googleMapsUrl?: string;
  description: string;
  techStack: string[];
  repoUrl?: string;
  liveUrl?: string;
  milestones: ProjectMilestone[];
  team?: ProjectTeamMember[];
  attachments?: ProjectAttachment[];
  internalNotes?: string;
  isDraft?: boolean;
}

export interface ClientItem {
  id: string;
  initials: string;
  name: string;
  projectsCount: number;
  paymentStatus: PaymentStatus;
  avatarBg: string;
}

export interface TaskItem {
  id: string;
  title: string;
  done: boolean;
}

export interface RevenueMonth {
  month: string;
  amount: number;
  barHeightPx: number;
  highlighted?: boolean;
}

export interface DeadlineItem {
  id: string;
  day: string;
  month: string;
  title: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  unread: boolean;
}

export type VaultFileType = 'PDF' | 'Image' | 'Document' | 'Spreadsheet' | 'Text';

export interface VaultFolderItem {
  id: string;
  name: string;
  parentPath: string[];
}

export interface VaultItem {
  id: string;
  title: string;
  folderPath: string[];
  fileName: string;
  fileSize: string;
  fileType: VaultFileType;
  updatedAt: string;
  notes?: string;
  previewUrl?: string;
  contentText?: string;
}
