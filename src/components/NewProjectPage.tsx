import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AppWindow,
  ArrowLeft,
  Check,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Loader2,
  MapPin,
  Monitor,
  Plus,
  Smartphone,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { AGENCY_TEAM_MEMBERS, CLIENT_CONTACT_DEFAULTS } from '../data/mockData';
import type {
  ClientItem,
  PaymentTerms,
  ProjectAttachment,
  ProjectItem,
  ProjectMilestone,
  ProjectPriority,
  ProjectStatus,
  ProjectTeamMember,
  ProjectType,
} from '../types/dashboard';
import {
  DEFAULT_START_ISO,
  buildGoogleMapsUrl,
  diffDaysFromStart,
  formatDisplayDate,
  formatInr,
  getInitials,
  inferProjectType,
  lookupGoogleMapsLocation,
  mapTypeToCategoryAndIcon,
  parseGoogleMapsUrl,
  parseToIsoDate,
} from '../utils/projectHelpers';
import { LocationMap } from './LocationMap';
import { SkyvanceDatePicker } from './SkyvanceDatePicker';
import { SkyvanceSelect, type SelectOption } from './SkyvanceSelect';
import { StatusBadge } from './StatusBadge';
import { WordsPullUp } from './WordsPullUp';

export interface NewProjectPageProps {
  mode: 'create' | 'edit';
  initialProject?: ProjectItem | null;
  existingClients: ClientItem[];
  onSaveProject: (payload: Omit<ProjectItem, 'id'>, existingId?: string) => void;
  onCancel: () => void;
  onGoToProjects: () => void;
}

interface MilestoneRowDraft {
  id: string;
  title: string;
  dueIso: string;
  done: boolean;
}

const PROJECT_TYPE_OPTIONS: {
  value: ProjectType;
  label: string;
  Icon: React.FC<{ size?: number; className?: string }>;
}[] = [
  { value: 'Website', label: 'Website', Icon: Globe },
  { value: 'Web app', label: 'Web app', Icon: AppWindow },
  { value: 'Mobile app', label: 'Mobile app', Icon: Smartphone },
  { value: 'ERP / Software', label: 'ERP / Software', Icon: Monitor },
  { value: 'Other', label: 'Other', Icon: Layers },
];

const STATUS_OPTIONS: ProjectStatus[] = ['On track', 'In review', 'Delayed'];
const PRIORITY_OPTIONS: ProjectPriority[] = ['Low', 'Medium', 'High'];

const PAYMENT_TERMS_OPTIONS: SelectOption<PaymentTerms>[] = [
  { value: '50% advance + 50% on delivery', label: '50% advance + 50% on delivery' },
  { value: '100% on delivery', label: '100% on delivery' },
  { value: 'Milestone-based', label: 'Milestone-based' },
  { value: 'Monthly', label: 'Monthly' },
];

const PRESET_TECH_STACK = [
  'React',
  'Node.js',
  'PHP',
  'Python',
  'Flutter',
  'WordPress',
  'Supabase',
  'PostgreSQL',
  'MySQL',
  'Firebase',
];

const FIELD_CLS =
  'min-h-[46px] w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-4 py-2.5 text-[14px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none transition focus:border-[#C0FF00]/65 focus:shadow-[0_0_0_3px_rgba(192,255,0,0.1)]';

const TEXTAREA_CLS =
  'min-h-[96px] w-full resize-y rounded-[20px] border border-[#282828] bg-[#0E0E0E] p-4 text-[14px] font-medium leading-relaxed text-[#F2F3F5] placeholder-[#787878] outline-none transition focus:border-[#C0FF00]/65 focus:shadow-[0_0_0_3px_rgba(192,255,0,0.1)]';

interface SectionCardProps {
  step: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
  step,
  title,
  subtitle,
  children,
}) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{
      duration: 0.42,
      delay: Math.min(step - 1, 5) * 0.045,
      ease: [0.16, 1, 0.3, 1],
    }}
    className="cd flex flex-col gap-5 p-5 xl:p-6"
  >
    <div className="flex items-start gap-3.5 border-b border-[#282828] pb-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#8C9199]/35 bg-[#222222] text-[13px] font-extrabold text-[#FFFFFF]">
        {step}
      </span>
      <div className="min-w-0">
        <h2 className="text-[17px] font-extrabold leading-snug text-[#FFFFFF]">
          {title}
        </h2>
        <p className="mt-0.5 text-[13px] font-medium text-[#787878]">
          {subtitle}
        </p>
      </div>
    </div>
    {children}
  </motion.section>
);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed);
}

function isValidOptionalEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export const NewProjectPage: React.FC<NewProjectPageProps> = ({
  mode,
  initialProject,
  existingClients,
  onSaveProject,
  onCancel,
  onGoToProjects,
}) => {
  const isEdit = mode === 'edit' && Boolean(initialProject);

  const clientNames = useMemo(
    () => existingClients.map((c) => c.name),
    [existingClients]
  );

  const initialClientIsExisting = isEdit
    ? clientNames.includes(initialProject?.client ?? '')
    : true;

  // 1. Basic details
  const [name, setName] = useState(initialProject?.name ?? '');
  const [projectType, setProjectType] = useState<ProjectType | null>(
    initialProject ? inferProjectType(initialProject) : null
  );
  const [description, setDescription] = useState(
    initialProject?.description ?? ''
  );
  const [status, setStatus] = useState<ProjectStatus>(
    initialProject?.status ?? 'On track'
  );
  const [priority, setPriority] = useState<ProjectPriority>(
    initialProject?.priority ?? 'Medium'
  );

  // 2. Client
  const [clientMode, setClientMode] = useState<'existing' | 'new'>(
    initialClientIsExisting ? 'existing' : 'new'
  );
  const [existingClientName, setExistingClientName] = useState(
    initialClientIsExisting ? initialProject?.client ?? '' : ''
  );
  const [newClientName, setNewClientName] = useState(
    !initialClientIsExisting ? initialProject?.client ?? '' : ''
  );
  const [clientContact, setClientContact] = useState(
    initialProject?.clientContact ?? ''
  );
  const [clientPhone, setClientPhone] = useState(
    initialProject?.clientPhone ?? ''
  );
  const [clientEmail, setClientEmail] = useState(
    initialProject?.clientEmail ?? ''
  );
  const [clientLocation, setClientLocation] = useState(
    initialProject?.clientLocation ?? ''
  );
  const [clientCoordinates, setClientCoordinates] = useState(
    initialProject?.clientCoordinates ?? ''
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialProject?.googleMapsUrl ?? ''
  );
  const [mapsFetchState, setMapsFetchState] = useState<
    'idle' | 'fetching' | 'resolved' | 'short-link'
  >('idle');
  const mapsAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      mapsAbortRef.current?.abort();
    };
  }, []);

  // 3. Timeline
  const [startIso, setStartIso] = useState(
    parseToIsoDate(initialProject?.startDate) || DEFAULT_START_ISO
  );
  const [deadlineIso, setDeadlineIso] = useState(
    parseToIsoDate(initialProject?.deadline) || ''
  );
  const [progress, setProgress] = useState<number>(
    initialProject?.progress ?? 0
  );

  // 4. Budget & payment
  const [budgetRaw, setBudgetRaw] = useState(
    initialProject ? String(initialProject.budget) : ''
  );
  const [advanceRaw, setAdvanceRaw] = useState(
    initialProject ? String(initialProject.collected) : '0'
  );
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerms>(
    initialProject?.paymentTerms ?? '50% advance + 50% on delivery'
  );
  const [gstEnabled, setGstEnabled] = useState<boolean>(
    initialProject?.gstEnabled ?? false
  );

  // 5. Scope & tech
  const [selectedTech, setSelectedTech] = useState<string[]>(
    initialProject?.techStack ?? []
  );
  const [customTechOptions, setCustomTechOptions] = useState<string[]>(() =>
    (initialProject?.techStack ?? []).filter(
      (tech) => !PRESET_TECH_STACK.includes(tech)
    )
  );
  const [addingTech, setAddingTech] = useState(false);
  const [customTechInput, setCustomTechInput] = useState('');
  const [repoUrl, setRepoUrl] = useState(initialProject?.repoUrl ?? '');
  const [liveUrl, setLiveUrl] = useState(initialProject?.liveUrl ?? '');

  // 6. Milestones
  const [milestones, setMilestones] = useState<MilestoneRowDraft[]>(() => {
    if (initialProject && initialProject.milestones.length > 0) {
      return initialProject.milestones.map((m) => ({
        id: m.id,
        title: m.title,
        dueIso: parseToIsoDate(m.dueDate),
        done: m.done,
      }));
    }
    return [
      {
        id: `ms-${Date.now()}-1`,
        title: '',
        dueIso: '',
        done: false,
      },
    ];
  });

  // 7. Team, files & notes
  const [teamRoster, setTeamRoster] = useState<ProjectTeamMember[]>(() => {
    const existingIds = new Set(AGENCY_TEAM_MEMBERS.map((m) => m.id));
    const extras = (initialProject?.team ?? []).filter(
      (m) => !existingIds.has(m.id)
    );
    return [...AGENCY_TEAM_MEMBERS, ...extras];
  });
  const [assignedTeamIds, setAssignedTeamIds] = useState<string[]>(() =>
    initialProject?.team
      ? initialProject.team.map((m) => m.id)
      : [AGENCY_TEAM_MEMBERS[0].id]
  );
  const [addingMember, setAddingMember] = useState(false);
  const [newMemberName, setNewMemberName] = useState('');
  const [attachments, setAttachments] = useState<ProjectAttachment[]>(
    initialProject?.attachments ?? []
  );
  const [dragActive, setDragActive] = useState(false);
  const [internalNotes, setInternalNotes] = useState(
    initialProject?.internalNotes ?? ''
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Touched validation tracking
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  // Computed values & validations
  const resolvedClientName = (
    clientMode === 'existing' ? existingClientName : newClientName
  ).trim();

  const budgetNum = Math.max(0, Number(budgetRaw) || 0);
  const advanceNum = Math.max(0, Number(advanceRaw) || 0);
  const pendingAmount = Math.max(0, budgetNum - advanceNum);
  const gstAmount = gstEnabled ? Math.round(budgetNum * 0.18) : 0;
  const totalWithGst = budgetNum + gstAmount;

  const daysFromStart = useMemo(
    () => diffDaysFromStart(startIso, deadlineIso),
    [startIso, deadlineIso]
  );

  const isNameValid = name.trim().length > 0;
  const isTypeValid = projectType !== null;
  const isClientValid = resolvedClientName.length > 0;
  const isDeadlineRangeValid =
    daysFromStart === null ? Boolean(deadlineIso) : daysFromStart >= 0;
  const isDeadlineValid = Boolean(deadlineIso) && isDeadlineRangeValid;
  const isBudgetValid = budgetRaw.trim() !== '' && budgetNum > 0;
  const isEmailValid = isValidOptionalEmail(clientEmail);
  const isMapsUrlValid = isValidOptionalUrl(googleMapsUrl);
  const isRepoValid = isValidOptionalUrl(repoUrl);
  const isLiveValid = isValidOptionalUrl(liveUrl);

  const isFormValid =
    isNameValid &&
    isTypeValid &&
    isClientValid &&
    isDeadlineValid &&
    isBudgetValid &&
    isEmailValid &&
    isMapsUrlValid &&
    isRepoValid &&
    isLiveValid;

  const clientSelectOptions = useMemo<SelectOption<string>[]>(
    () => [
      { value: '', label: 'Select existing client' },
      ...existingClients.map((c) => ({
        value: c.name,
        label: c.name,
        hint: c.paymentStatus,
      })),
    ],
    [existingClients]
  );

  const validMilestones = useMemo(
    () => milestones.filter((m) => m.title.trim().length > 0),
    [milestones]
  );

  const assignedMembers = useMemo(
    () => teamRoster.filter((m) => assignedTeamIds.includes(m.id)),
    [teamRoster, assignedTeamIds]
  );

  const allTechChips = useMemo(
    () => [...PRESET_TECH_STACK, ...customTechOptions],
    [customTechOptions]
  );

  const handleSelectExistingClient = (selectedName: string) => {
    mapsAbortRef.current?.abort();
    setMapsFetchState('idle');
    setExistingClientName(selectedName);
    markTouched('client');
    const defaults = CLIENT_CONTACT_DEFAULTS[selectedName];
    if (defaults) {
      setClientContact(defaults.contactPerson);
      setClientPhone(defaults.phone);
      setClientEmail(defaults.email);
      setClientLocation(defaults.location);
      setClientCoordinates(defaults.coordinates);
      setGoogleMapsUrl(defaults.googleMapsUrl);
    }
  };

  const handleGoogleMapsUrlChange = (rawValue: string) => {
    const urlInText = /https?:\/\/[^\s]+/i.exec(rawValue.trim())?.[0];
    const cleanValue = urlInText ?? rawValue;
    setGoogleMapsUrl(cleanValue);
    mapsAbortRef.current?.abort();

    const parsed = parseGoogleMapsUrl(rawValue);
    if (parsed.coordinates) {
      setClientCoordinates(parsed.coordinates);
    }
    if (parsed.locationName) {
      setClientLocation(parsed.locationName);
    }

    const trimmed = cleanValue.trim();
    if (!trimmed) {
      setMapsFetchState('idle');
      return;
    }

    const needsNetworkLookup =
      parsed.isShortLink ||
      Boolean(parsed.rawLatLng && !parsed.locationName) ||
      Boolean(!parsed.rawLatLng && parsed.searchQuery) ||
      /^https?:\/\//i.test(trimmed);

    if (!needsNetworkLookup) {
      setMapsFetchState(
        parsed.coordinates || parsed.locationName ? 'resolved' : 'idle'
      );
      return;
    }

    const controller = new AbortController();
    mapsAbortRef.current = controller;
    setMapsFetchState('fetching');

    void lookupGoogleMapsLocation(rawValue, parsed, controller.signal).then(
      (resolved) => {
        if (controller.signal.aborted) return;
        if (resolved?.locationName) {
          setClientLocation(resolved.locationName);
        }
        if (resolved?.coordinates) {
          setClientCoordinates(resolved.coordinates);
        }
        const succeeded = Boolean(
          resolved?.locationName ||
            resolved?.coordinates ||
            parsed.coordinates ||
            parsed.locationName
        );
        if (succeeded) {
          setMapsFetchState('resolved');
        } else if (parsed.isShortLink) {
          setMapsFetchState('short-link');
        } else {
          setMapsFetchState('idle');
        }
      }
    );
  };

  const handleToggleTech = (tech: string) => {
    setSelectedTech((prev) =>
      prev.includes(tech) ? prev.filter((item) => item !== tech) : [...prev, tech]
    );
  };

  const handleConfirmCustomTech = () => {
    const clean = customTechInput.trim();
    if (!clean) return;
    if (!allTechChips.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setCustomTechOptions((prev) => [...prev, clean]);
    }
    if (!selectedTech.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setSelectedTech((prev) => [...prev, clean]);
    }
    setCustomTechInput('');
    setAddingTech(false);
  };

  const handleAddMilestoneRow = () => {
    setMilestones((prev) => [
      ...prev,
      {
        id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: '',
        dueIso: deadlineIso || '',
        done: false,
      },
    ]);
  };

  const handleUpdateMilestoneRow = (
    id: string,
    patch: Partial<MilestoneRowDraft>
  ) => {
    setMilestones((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveMilestoneRow = (id: string) => {
    setMilestones((prev) => prev.filter((row) => row.id !== id));
  };

  const handleToggleMember = (memberId: string) => {
    setAssignedTeamIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleConfirmAddMember = () => {
    const clean = newMemberName.trim();
    if (!clean) return;
    const newId = `tm-${Date.now()}`;
    const newMember: ProjectTeamMember = {
      id: newId,
      name: clean,
      initials: getInitials(clean),
    };
    setTeamRoster((prev) => [...prev, newMember]);
    setAssignedTeamIds((prev) => [...prev, newId]);
    setNewMemberName('');
    setAddingMember(false);
  };

  const handleAppendFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const incoming: ProjectAttachment[] = Array.from(fileList).map((f) => ({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: f.name,
      sizeLabel: formatFileSize(f.size),
      type: f.type || f.name.split('.').pop()?.toUpperCase() || 'FILE',
    }));
    setAttachments((prev) => [...prev, ...incoming]);
  };

  const buildPayload = (asDraft: boolean): Omit<ProjectItem, 'id'> => {
    const finalType: ProjectType = projectType ?? 'Website';
    const { category, iconType } = mapTypeToCategoryAndIcon(finalType);
    const serializedMilestones: ProjectMilestone[] = validMilestones.map((m) => ({
      id: m.id,
      title: m.title.trim(),
      done: m.done,
      dueDate: m.dueIso ? formatDisplayDate(m.dueIso) : undefined,
    }));

    return {
      name: name.trim() || 'Untitled draft',
      client: resolvedClientName || 'Unassigned client',
      category,
      projectType: finalType,
      progress: Math.min(100, Math.max(0, Number(progress) || 0)),
      startDate: formatDisplayDate(startIso),
      deadline: deadlineIso ? formatDisplayDate(deadlineIso) : 'TBD',
      status,
      iconType,
      priority,
      budget: budgetNum,
      collected: advanceNum,
      paymentTerms,
      gstEnabled,
      clientContact: clientContact.trim() || undefined,
      clientPhone: clientPhone.trim() || undefined,
      clientEmail: clientEmail.trim() || undefined,
      clientLocation: clientLocation.trim() || undefined,
      clientCoordinates: clientCoordinates.trim() || undefined,
      googleMapsUrl: googleMapsUrl.trim() || undefined,
      description:
        description.trim() || `${finalType} engagement for ${resolvedClientName || 'client'}.`,
      techStack: selectedTech.length > 0 ? selectedTech : [category],
      repoUrl: repoUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      milestones: serializedMilestones,
      team: assignedMembers,
      attachments,
      internalNotes: internalNotes.trim() || undefined,
      isDraft: asDraft,
    };
  };

  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      name: true,
      projectType: true,
      client: true,
      deadline: true,
      budget: true,
      email: true,
      googleMapsUrl: true,
      repoUrl: true,
      liveUrl: true,
    });
    if (!isFormValid) return;
    onSaveProject(buildPayload(false), isEdit ? initialProject?.id : undefined);
  };

  const handleSaveDraft = () => {
    onSaveProject(buildPayload(true), isEdit ? initialProject?.id : undefined);
  };

  const requiredChecks = [
    { key: 'name', label: 'Project name', valid: isNameValid },
    { key: 'projectType', label: 'Project type', valid: isTypeValid },
    { key: 'client', label: 'Client name', valid: isClientValid },
    { key: 'deadline', label: 'Deadline', valid: isDeadlineValid },
    { key: 'budget', label: 'Total budget', valid: isBudgetValid },
  ];

  return (
    <form onSubmit={handleSubmitCreate} noValidate className="flex flex-col gap-5 pb-6">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        className="cd flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 xl:px-6"
      >
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#282828] bg-[#1E1E1E] px-4 py-2 text-[13.5px] font-bold text-[#F2F3F5] transition hover:border-[#8C9199]/60 hover:bg-[#282828]"
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-semibold text-[#787878]"
            >
              <button
                type="button"
                onClick={onGoToProjects}
                className="min-h-[28px] rounded px-1 text-[#8C9199] hover:text-[#FFFFFF] hover:underline"
              >
                Projects
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#C0FF00]">
                {isEdit ? 'Edit project' : 'New project'}
              </span>
            </nav>
            <h2 className="text-[22px] font-extrabold leading-tight text-[#FFFFFF] sm:text-[24px]">
              <WordsPullUp text={isEdit ? 'Edit project' : 'New project'} />
            </h2>
          </div>
        </div>

        <span className="rounded-full border border-[#282828] bg-[#1D1D1D] px-3.5 py-2 text-[12px] font-bold text-[#8C9199]">
          {requiredChecks.filter((c) => c.valid).length} of {requiredChecks.length}{' '}
          required complete
        </span>
      </motion.div>

      {/* Main Two-Column Responsive Grid (stacks below 1180px) */}
      <div className="grid grid-cols-1 gap-5 min-[1180px]:grid-cols-12 min-[1180px]:items-start">
        {/* Left Column: 7 Section Cards */}
        <div className="flex flex-col gap-5 min-[1180px]:col-span-8">
          {/* 1. Basic details */}
          <SectionCard
            step={1}
            title="Basic details"
            subtitle="What are you building?"
          >
            <div>
              <label
                htmlFor="np-project-name"
                className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
              >
                Project name <span className="text-[#C0FF00]">*</span>
              </label>
              <input
                id="np-project-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => markTouched('name')}
                placeholder="e.g. Inventory Portal Redesign"
                className={`${FIELD_CLS} ${
                  touched.name && !isNameValid ? 'border-[#FF5A52]' : ''
                }`}
              />
              {touched.name && !isNameValid && (
                <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                  Project name is required.
                </p>
              )}
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                Project type <span className="text-[#C0FF00]">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                {PROJECT_TYPE_OPTIONS.map(({ value, label, Icon }) => {
                  const selected = projectType === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setProjectType(value);
                        markTouched('projectType');
                      }}
                      className={`flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-[18px] border px-3 py-3 text-center transition ${
                        selected
                          ? 'border-[#C0FF00] bg-[#C0FF00]/10 text-[#FFFFFF] shadow-[0_0_0_2px_rgba(192,255,0,0.12)]'
                          : 'border-[#282828] bg-[#0E0E0E] text-[#C9CDD3] hover:border-[#8C9199]/60 hover:bg-[#1D1D1D]'
                      }`}
                    >
                      <Icon
                        size={20}
                        className={selected ? 'text-[#C0FF00]' : 'text-[#8C9199]'}
                      />
                      <span className="text-[12.5px] font-bold leading-snug">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {touched.projectType && !isTypeValid && (
                <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                  Select a project type.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="np-short-desc"
                className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
              >
                Short description
              </label>
              <textarea
                id="np-short-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the project goals, main deliverables, and core pages..."
                className={TEXTAREA_CLS}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                  Status
                </span>
                <div
                  className="grid grid-cols-3 gap-1.5 rounded-full border border-[#282828] bg-[#0E0E0E] p-1"
                  role="group"
                  aria-label="Status"
                >
                  {STATUS_OPTIONS.map((opt) => {
                    const active = status === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatus(opt)}
                        className={`min-h-[44px] rounded-full px-2.5 py-2 text-[12.5px] font-bold leading-tight transition ${
                          active
                            ? 'bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] text-[#0E0E0E] shadow-sm'
                            : 'text-[#8C9199] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                  Priority
                </span>
                <div
                  className="grid grid-cols-3 gap-1.5 rounded-full border border-[#282828] bg-[#0E0E0E] p-1"
                  role="group"
                  aria-label="Priority"
                >
                  {PRIORITY_OPTIONS.map((opt) => {
                    const active = priority === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPriority(opt)}
                        className={`min-h-[44px] rounded-full px-2.5 py-2 text-[12.5px] font-bold leading-tight transition ${
                          active
                            ? opt === 'High'
                              ? 'bg-[#FF5A52] text-[#FFFFFF]'
                              : opt === 'Medium'
                                ? 'bg-[#C0FF00] text-[#0E0E0E]'
                                : 'bg-[#F2F3F5] text-[#0E0E0E]'
                            : 'text-[#8C9199] hover:text-[#FFFFFF]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 2. Client */}
          <SectionCard step={2} title="Client" subtitle="Who is this project for?">
            <div>
              <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                Client type
              </span>
              <div
                className="inline-flex flex-wrap gap-1.5 rounded-full border border-[#282828] bg-[#0E0E0E] p-1"
                role="group"
                aria-label="Client mode"
              >
                {(['existing', 'new'] as const).map((modeOption) => {
                  const active = clientMode === modeOption;
                  return (
                    <button
                      key={modeOption}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setClientMode(modeOption);
                        markTouched('client');
                      }}
                      className={`min-h-[44px] rounded-full px-5 py-2 text-[13px] font-bold transition ${
                        active
                          ? 'bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] text-[#0E0E0E]'
                          : 'text-[#8C9199] hover:text-[#FFFFFF]'
                      }`}
                    >
                      {modeOption === 'existing' ? 'Existing client' : 'New client'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                {clientMode === 'existing' ? (
                  <SkyvanceSelect
                    label="Client name *"
                    value={existingClientName}
                    options={clientSelectOptions}
                    onChange={handleSelectExistingClient}
                  />
                ) : (
                  <>
                    <label
                      htmlFor="np-client-name"
                      className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                    >
                      Client name <span className="text-[#C0FF00]">*</span>
                    </label>
                    <input
                      id="np-client-name"
                      type="text"
                      value={newClientName}
                      onChange={(e) => setNewClientName(e.target.value)}
                      onBlur={() => markTouched('client')}
                      placeholder="e.g. Apex Logistics Pvt. Ltd."
                      className={`${FIELD_CLS} ${
                        touched.client && !isClientValid ? 'border-[#FF5A52]' : ''
                      }`}
                    />
                  </>
                )}
                {touched.client && !isClientValid && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    {clientMode === 'existing'
                      ? 'Please select an existing client.'
                      : 'Client name is required.'}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="np-contact-person"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Contact person
                </label>
                <input
                  id="np-contact-person"
                  type="text"
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  placeholder="e.g. Rajesh Verma"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label
                  htmlFor="np-phone"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Phone
                </label>
                <input
                  id="np-phone"
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label
                  htmlFor="np-email"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Email
                </label>
                <input
                  id="np-email"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  onBlur={() => markTouched('email')}
                  placeholder="contact@company.in"
                  className={`${FIELD_CLS} ${
                    touched.email && !isEmailValid ? 'border-[#FF5A52]' : ''
                  }`}
                />
                {touched.email && !isEmailValid && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Enter a valid email address.
                  </p>
                )}
              </div>
            </div>

            {/* Client Location & Google Maps */}
            <div className="border-t border-[#282828] pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-[#C0FF00]" />
                  <span className="text-[13.5px] font-extrabold text-[#FFFFFF]">
                    Client location & Google Maps
                  </span>
                </div>

                {buildGoogleMapsUrl(clientLocation, clientCoordinates, googleMapsUrl) ? (
                  <a
                    href={
                      buildGoogleMapsUrl(
                        clientLocation,
                        clientCoordinates,
                        googleMapsUrl
                      ) ?? '#'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#282828] bg-[#1E1E1E] px-4 py-2 text-[12.5px] font-bold text-[#C0FF00] transition hover:border-[#C0FF00]/60 hover:bg-[#282828]"
                  >
                    <span>Open Google Maps</span>
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <a
                    href="https://www.google.com/maps"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#282828] bg-[#1E1E1E] px-4 py-2 text-[12.5px] font-bold text-[#C9CDD3] transition hover:border-[#8C9199] hover:text-[#FFFFFF]"
                  >
                    <span>Find on Google Maps</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="np-google-maps"
                      className="text-[13px] font-bold text-[#C9CDD3]"
                    >
                      Google Maps link
                    </label>
                    {mapsFetchState === 'fetching' && (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C0FF00]/30 bg-[#C0FF00]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#C0FF00]">
                        <Loader2 size={12} className="animate-spin" />
                        Fetching address...
                      </span>
                    )}
                    {mapsFetchState === 'resolved' && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#C0FF00]/30 bg-[#1B220B] px-2.5 py-0.5 text-[11px] font-bold text-[#C0FF00]">
                        <Check size={12} />
                        Location fetched
                      </span>
                    )}
                  </div>
                  <input
                    id="np-google-maps"
                    type="text"
                    value={googleMapsUrl}
                    onChange={(e) => handleGoogleMapsUrlChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleGoogleMapsUrlChange(googleMapsUrl);
                      }
                    }}
                    onBlur={() => markTouched('googleMapsUrl')}
                    placeholder="Paste any Google Maps link (short maps.app.goo.gl or full google.com/maps)"
                    className={`${FIELD_CLS} ${
                      touched.googleMapsUrl && !isMapsUrlValid
                        ? 'border-[#FF5A52]'
                        : ''
                    }`}
                  />
                  {touched.googleMapsUrl && !isMapsUrlValid ? (
                    <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                      Enter a valid Google Maps link starting with https:// or http://.
                    </p>
                  ) : mapsFetchState === 'short-link' ? (
                    <p className="mt-1.5 text-[12px] font-medium text-[#FDE68A]">
                      Short maps.app.goo.gl links hide coordinates from the browser — open once and paste the full google.com/maps URL to auto-fill City & Coordinates.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[12px] font-medium text-[#787878]">
                      Paste any Google Maps link — City / office location and Coordinates fill automatically.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="np-client-location"
                    className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                  >
                    City / office location
                  </label>
                  <input
                    id="np-client-location"
                    type="text"
                    value={clientLocation}
                    onChange={(e) => setClientLocation(e.target.value)}
                    placeholder="Auto-filled or type city / area"
                    className={FIELD_CLS}
                  />
                </div>

                <div>
                  <label
                    htmlFor="np-client-coords"
                    className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                  >
                    Coordinates
                  </label>
                  <input
                    id="np-client-coords"
                    type="text"
                    value={clientCoordinates}
                    onChange={(e) => setClientCoordinates(e.target.value)}
                    placeholder="e.g. 23.0225° N, 72.5714° E"
                    className={FIELD_CLS}
                  />
                </div>
              </div>

              {(clientLocation.trim() ||
                clientCoordinates.trim() ||
                googleMapsUrl.trim()) && (
                <div className="mt-4 flex flex-col items-start gap-2 rounded-[20px] border border-[#282828] bg-[#111111] p-4">
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-[#8C9199]">
                    Live Map Card Preview (click card to expand)
                  </span>
                  <LocationMap
                    location={clientLocation.trim() || resolvedClientName || 'Client location'}
                    coordinates={clientCoordinates.trim() || 'Tap Maps to view exact pin'}
                    googleMapsUrl={googleMapsUrl.trim() || undefined}
                  />
                </div>
              )}
            </div>
          </SectionCard>

          {/* 3. Timeline */}
          <SectionCard
            step={3}
            title="Timeline"
            subtitle="When does it start and finish?"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="np-start-date"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Start date
                </label>
                <SkyvanceDatePicker
                  id="np-start-date"
                  ariaLabel="Start date"
                  value={startIso}
                  onChange={setStartIso}
                  placeholder="Pick start date"
                />
                {startIso && (
                  <p className="mt-1.5 text-[12px] font-medium text-[#787878]">
                    Formatted: {formatDisplayDate(startIso)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="np-deadline"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Deadline <span className="text-[#C0FF00]">*</span>
                </label>
                <SkyvanceDatePicker
                  id="np-deadline"
                  ariaLabel="Deadline"
                  value={deadlineIso}
                  onChange={(iso) => {
                    setDeadlineIso(iso);
                    markTouched('deadline');
                  }}
                  onBlur={() => markTouched('deadline')}
                  invalid={touched.deadline && !isDeadlineValid}
                  placeholder="Select deadline"
                />
                {touched.deadline && !deadlineIso ? (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Deadline is required.
                  </p>
                ) : daysFromStart !== null && daysFromStart < 0 ? (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Deadline must be on or after the start date.
                  </p>
                ) : daysFromStart !== null ? (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#C0FF00]">
                    {daysFromStart} days from start ({formatDisplayDate(deadlineIso)})
                  </p>
                ) : (
                  <p className="mt-1.5 text-[12px] font-medium text-[#787878]">
                    Select a target delivery date.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[20px] border border-[#282828] bg-[#111111] p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="np-progress"
                  className="text-[13.5px] font-bold text-[#C9CDD3]"
                >
                  Initial progress
                </label>
                <span className="rounded-full bg-[#222222] px-3 py-1 text-[13.5px] font-extrabold text-[#C0FF00] tabular-nums">
                  {progress}%
                </span>
              </div>
              <input
                id="np-progress"
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="min-h-[44px] w-full accent-[#C0FF00]"
              />
            </div>
          </SectionCard>

          {/* 4. Budget & payment */}
          <SectionCard
            step={4}
            title="Budget & payment"
            subtitle="Money details in Indian rupees"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="np-budget"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Total budget in INR <span className="text-[#C0FF00]">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-4 text-[14px] font-extrabold text-[#8C9199]">
                    ₹
                  </span>
                  <input
                    id="np-budget"
                    type="number"
                    min={0}
                    step={1000}
                    value={budgetRaw}
                    onChange={(e) => setBudgetRaw(e.target.value)}
                    onBlur={() => markTouched('budget')}
                    placeholder="150000"
                    className={`${FIELD_CLS} pl-8 tabular-nums ${
                      touched.budget && !isBudgetValid ? 'border-[#FF5A52]' : ''
                    }`}
                  />
                </div>
                {touched.budget && !isBudgetValid ? (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Enter a valid total budget above ₹0.
                  </p>
                ) : (
                  <p className="mt-1.5 text-[12px] font-medium text-[#787878]">
                    Formatted: {formatInr(budgetNum)}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="np-advance"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Advance received in INR
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-4 text-[14px] font-extrabold text-[#8C9199]">
                    ₹
                  </span>
                  <input
                    id="np-advance"
                    type="number"
                    min={0}
                    step={1000}
                    value={advanceRaw}
                    onChange={(e) => setAdvanceRaw(e.target.value)}
                    placeholder="0"
                    className={`${FIELD_CLS} pl-8 tabular-nums`}
                  />
                </div>
                <p className="mt-1.5 text-[12px] font-semibold text-[#C9CDD3]">
                  Pending: {formatInr(pendingAmount)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SkyvanceSelect
                label="Payment terms"
                value={paymentTerms}
                options={PAYMENT_TERMS_OPTIONS}
                onChange={setPaymentTerms}
              />

              <div>
                <span className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]">
                  GST
                </span>
                <div
                  className="grid grid-cols-2 gap-1.5 rounded-full border border-[#282828] bg-[#0E0E0E] p-1"
                  role="group"
                  aria-label="GST setting"
                >
                  <button
                    type="button"
                    aria-pressed={!gstEnabled}
                    onClick={() => setGstEnabled(false)}
                    className={`min-h-[44px] rounded-full px-3 py-2 text-[13px] font-bold transition ${
                      !gstEnabled
                        ? 'bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] text-[#0E0E0E]'
                        : 'text-[#8C9199] hover:text-[#FFFFFF]'
                    }`}
                  >
                    No GST
                  </button>
                  <button
                    type="button"
                    aria-pressed={gstEnabled}
                    onClick={() => setGstEnabled(true)}
                    className={`min-h-[44px] rounded-full px-3 py-2 text-[13px] font-bold transition ${
                      gstEnabled
                        ? 'bg-[#C0FF00] text-[#0E0E0E]'
                        : 'text-[#8C9199] hover:text-[#FFFFFF]'
                    }`}
                  >
                    Add 18% GST
                  </button>
                </div>
                {gstEnabled && budgetNum > 0 && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#C0FF00]">
                    18% GST: {formatInr(gstAmount)} · Gross total:{' '}
                    {formatInr(totalWithGst)}
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          {/* 5. Scope & tech */}
          <SectionCard step={5} title="Scope & tech" subtitle="Tools and links">
            <div>
              <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                Tech stack
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {allTechChips.map((tech) => {
                  const selected = selectedTech.includes(tech);
                  return (
                    <button
                      key={tech}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleTech(tech)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-bold transition ${
                        selected
                          ? 'border-[#C0FF00] bg-[#C0FF00]/12 text-[#FFFFFF]'
                          : 'border-[#282828] bg-[#0E0E0E] text-[#8C9199] hover:border-[#8C9199]/60 hover:text-[#FFFFFF]'
                      }`}
                    >
                      {selected && <Check size={14} className="text-[#C0FF00]" />}
                      <span>{tech}</span>
                    </button>
                  );
                })}

                {!addingTech ? (
                  <button
                    type="button"
                    onClick={() => setAddingTech(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-dashed border-[#8C9199]/50 bg-[#1A1A1A] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:border-[#C0FF00]"
                  >
                    <Plus size={15} />
                    <span>Add</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={customTechInput}
                      onChange={(e) => setCustomTechInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleConfirmCustomTech();
                        }
                      }}
                      placeholder="Custom tech..."
                      className="min-h-[44px] w-40 rounded-full border border-[#C0FF00]/50 bg-[#0E0E0E] px-3.5 py-2 text-[13px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleConfirmCustomTech}
                      className="min-h-[44px] rounded-full bg-[#C0FF00] px-4 py-2 text-[12.5px] font-extrabold text-[#0E0E0E]"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel custom tech"
                      onClick={() => {
                        setAddingTech(false);
                        setCustomTechInput('');
                      }}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#282828] bg-[#222222] text-[#C9CDD3]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="np-repo-link"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Repository link
                </label>
                <input
                  id="np-repo-link"
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  onBlur={() => markTouched('repoUrl')}
                  placeholder="https://github.com/skyvance/project"
                  className={`${FIELD_CLS} ${
                    touched.repoUrl && !isRepoValid ? 'border-[#FF5A52]' : ''
                  }`}
                />
                {touched.repoUrl && !isRepoValid && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Enter a valid URL starting with https:// or http://.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="np-live-link"
                  className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]"
                >
                  Live / staging link
                </label>
                <input
                  id="np-live-link"
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  onBlur={() => markTouched('liveUrl')}
                  placeholder="https://staging.skyvance.in"
                  className={`${FIELD_CLS} ${
                    touched.liveUrl && !isLiveValid ? 'border-[#FF5A52]' : ''
                  }`}
                />
                {touched.liveUrl && !isLiveValid && (
                  <p className="mt-1.5 text-[12px] font-semibold text-[#FCA5A5]">
                    Enter a valid URL starting with https:// or http://.
                  </p>
                )}
              </div>
            </div>
          </SectionCard>

          {/* 6. Milestones */}
          <SectionCard
            step={6}
            title="Milestones"
            subtitle="Break the project into steps"
          >
            <div className="flex flex-col gap-3">
              {milestones.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 items-center gap-2.5 rounded-[20px] border border-[#282828] bg-[#111111] p-3 sm:grid-cols-[36px_minmax(0,1fr)_175px_44px]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[12.5px] font-extrabold text-[#C9CDD3]">
                    {idx + 1}
                  </span>

                  <input
                    type="text"
                    value={row.title}
                    onChange={(e) =>
                      handleUpdateMilestoneRow(row.id, { title: e.target.value })
                    }
                    aria-label={`Milestone ${idx + 1} name`}
                    placeholder="Milestone title (e.g. Wireframes & UI Approval)"
                    className="min-h-[44px] w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-4 py-2 text-[13.5px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                  />

                  <SkyvanceDatePicker
                    compact
                    align="right"
                    value={row.dueIso}
                    onChange={(iso) =>
                      handleUpdateMilestoneRow(row.id, { dueIso: iso })
                    }
                    ariaLabel={`Milestone ${idx + 1} due date`}
                    placeholder="Due date"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveMilestoneRow(row.id)}
                    aria-label={`Remove milestone ${idx + 1}`}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#282828] bg-[#1D1D1D] text-[#8C9199] hover:border-[#FF5A52]/50 hover:text-[#FF7A73]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={handleAddMilestoneRow}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#282828] bg-[#222222] px-5 py-2.5 text-[13.5px] font-bold text-[#F2F3F5] hover:border-[#C0FF00]/60 hover:bg-[#282828]"
              >
                <Plus size={16} className="text-[#C0FF00]" />
                <span>Add milestone</span>
              </button>
            </div>
          </SectionCard>

          {/* 7. Team, files & notes */}
          <SectionCard
            step={7}
            title="Team, files & notes"
            subtitle="Who works on it and what to attach"
          >
            <div>
              <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                Assigned to
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {teamRoster.map((member) => {
                  const selected = assignedTeamIds.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleMember(member.id)}
                      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border py-1.5 pl-2 pr-4 text-[13px] font-bold transition ${
                        selected
                          ? 'border-[#C0FF00] bg-[#C0FF00]/12 text-[#FFFFFF]'
                          : 'border-[#282828] bg-[#0E0E0E] text-[#8C9199] hover:border-[#8C9199]/60 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold ${
                          selected
                            ? 'bg-[#C0FF00] text-[#0E0E0E]'
                            : 'bg-[#222222] text-[#C9CDD3]'
                        }`}
                      >
                        {member.initials}
                      </span>
                      <span>{member.name}</span>
                    </button>
                  );
                })}

                {!addingMember ? (
                  <button
                    type="button"
                    onClick={() => setAddingMember(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-dashed border-[#8C9199]/50 bg-[#1A1A1A] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:border-[#C0FF00]"
                  >
                    <Plus size={15} />
                    <span>Add member</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleConfirmAddMember();
                        }
                      }}
                      placeholder="Member name..."
                      className="min-h-[44px] w-44 rounded-full border border-[#C0FF00]/50 bg-[#0E0E0E] px-3.5 py-2 text-[13px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleConfirmAddMember}
                      className="min-h-[44px] rounded-full bg-[#C0FF00] px-4 py-2 text-[12.5px] font-extrabold text-[#0E0E0E]"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel add member"
                      onClick={() => {
                        setAddingMember(false);
                        setNewMemberName('');
                      }}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#282828] bg-[#222222] text-[#C9CDD3]"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-bold text-[#C9CDD3]">
                Attachments
              </span>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleAppendFiles(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`flex min-h-[124px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] border border-dashed p-5 text-center transition ${
                  dragActive
                    ? 'border-[#C0FF00] bg-[#C0FF00]/10'
                    : 'border-[#3A3D42] bg-[#0E0E0E] hover:border-[#8C9199]'
                }`}
              >
                <UploadCloud
                  size={24}
                  className={dragActive ? 'text-[#C0FF00]' : 'text-[#8C9199]'}
                />
                <p className="text-[14px] font-bold text-[#F2F3F5]">
                  Drop files here or browse
                </p>
                <p className="text-[12.5px] font-medium text-[#787878]">
                  Client brief, contract, logo, design files (PDF, DOC, PNG, ZIP)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                  onChange={(e) => {
                    handleAppendFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>

              {attachments.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {attachments.map((file) => (
                    <div
                      key={file.id}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#282828] bg-[#1D1D1D] py-1 pl-3.5 pr-1.5 text-[12.5px] font-semibold text-[#F2F3F5]"
                    >
                      <FileText size={14} className="shrink-0 text-[#C0FF00]" />
                      <span className="max-w-[200px] truncate">{file.name}</span>
                      <span className="text-[11.5px] text-[#787878]">
                        {file.sizeLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) =>
                            prev.filter((item) => item.id !== file.id)
                          )
                        }
                        aria-label={`Remove ${file.name}`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#8C9199] hover:text-[#FF5A52]"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="np-internal-notes"
                  className="text-[13px] font-bold text-[#C9CDD3]"
                >
                  Internal notes
                </label>
                <span className="text-[12px] font-medium text-[#787878]">
                  not shown to the client
                </span>
              </div>
              <textarea
                id="np-internal-notes"
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Internal dev notes, server credentials pointer, margin notes..."
                className={TEXTAREA_CLS}
              />
            </div>
          </SectionCard>
        </div>

        {/* Right Column: Sticky Project Summary Panel */}
        <aside className="min-[1180px]:sticky min-[1180px]:top-0 min-[1180px]:col-span-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="cd flex flex-col gap-4 p-5 xl:p-6"
          >
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#C0FF00]">
                PROJECT SUMMARY
              </span>
              <h3 className="mt-1.5 break-words text-[19px] font-extrabold leading-snug text-[#FFFFFF]">
                {name.trim() || 'Untitled project'}
              </h3>
              <p className="mt-0.5 break-words text-[13px] font-medium text-[#8C9199]">
                {resolvedClientName || 'No client selected'}
              </p>
            </div>

            {/* Live Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#282828] bg-[#222222] px-3 py-1 text-[11.5px] font-bold text-[#F2F3F5]">
                {projectType ?? 'Type not set'}
              </span>
              <StatusBadge status={status} />
              <span
                className={`rounded-full border px-3 py-1 text-[11.5px] font-bold ${
                  priority === 'High'
                    ? 'border-[#FF5A52]/35 bg-[#221616] text-[#FCA5A5]'
                    : priority === 'Medium'
                      ? 'border-[#C0FF00]/35 bg-[#1B220B] text-[#C0FF00]'
                      : 'border-[#282828] bg-[#1A1A1A] text-[#C9CDD3]'
                }`}
              >
                {priority} priority
              </span>
            </div>

            {/* Initial Progress */}
            <div className="rounded-[18px] border border-[#282828] bg-[#111111] p-3.5">
              <div className="pp">
                <span>Initial progress</span>
                <span className="text-[#FFFFFF] tabular-nums">{progress}%</span>
              </div>
              <div className="bar">
                <i style={{ width: `${progress}%` }} />
              </div>
            </div>

            {/* Summary Metric Rows */}
            <div className="divide-y divide-[#282828] text-[13px]">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Deadline</span>
                <span className="text-right font-bold text-[#F2F3F5]">
                  {deadlineIso ? formatDisplayDate(deadlineIso) : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Location</span>
                <span className="max-w-[180px] truncate text-right font-bold text-[#F2F3F5]">
                  {clientLocation.trim() || 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Budget</span>
                <span className="text-right font-bold text-[#F2F3F5] tabular-nums">
                  {formatInr(budgetNum)}
                  {gstEnabled && budgetNum > 0 && (
                    <span className="ml-1.5 text-[11.5px] font-semibold text-[#C0FF00]">
                      (+18% GST)
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">
                  Advance received
                </span>
                <span className="text-right font-bold text-[#F2F3F5] tabular-nums">
                  {formatInr(advanceNum)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Pending</span>
                <span className="text-right font-bold text-[#C0FF00] tabular-nums">
                  {formatInr(pendingAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Milestones</span>
                <span className="text-right font-bold text-[#F2F3F5]">
                  {validMilestones.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="font-semibold text-[#787878]">Team</span>
                <span className="text-right font-bold text-[#F2F3F5]">
                  {assignedMembers.length}
                </span>
              </div>
            </div>

            {/* Required Fields Checklist */}
            <div className="rounded-[18px] border border-[#282828] bg-[#111111] p-3.5">
              <div className="mb-2.5 text-[12px] font-extrabold uppercase tracking-wider text-[#C9CDD3]">
                Required fields
              </div>
              <ul className="flex flex-col gap-2">
                {requiredChecks.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-center gap-2.5 text-[13px] font-semibold"
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                        item.valid
                          ? 'border-[#C0FF00] bg-[#C0FF00] text-[#0E0E0E]'
                          : 'border-[#3A3D42] bg-[#0E0E0E] text-transparent'
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span
                      className={item.valid ? 'text-[#F2F3F5]' : 'text-[#787878]'}
                    >
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="submit"
                disabled={!isFormValid}
                className="min-h-[46px] w-full rounded-full border border-[#C0FF00] bg-[#C0FF00] px-5 py-2.5 text-[14px] font-extrabold text-[#0E0E0E] shadow-[0_6px_22px_rgba(192,255,0,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:border-[#282828] disabled:bg-[#222222] disabled:text-[#787878] disabled:shadow-none"
              >
                {isEdit ? 'Save changes' : 'Create project'}
              </button>

              <button
                type="button"
                onClick={handleSaveDraft}
                className="min-h-[44px] w-full rounded-full border border-[#282828] bg-[#1D1D1D] px-5 py-2.5 text-[13.5px] font-bold text-[#F2F3F5] transition hover:border-[#8C9199]/60 hover:bg-[#282828]"
              >
                Save as draft
              </button>

              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] w-full rounded-full px-4 py-2 text-[13.5px] font-bold text-[#8C9199] hover:text-[#FFFFFF] hover:underline"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </aside>
      </div>
    </form>
  );
};
