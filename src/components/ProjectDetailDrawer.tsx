import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, MapPin, Trash2, X } from 'lucide-react';
import { buildGoogleMapsUrl } from '../utils/projectHelpers';
import { LocationMap } from './LocationMap';
import type {
  ProjectCategory,
  ProjectItem,
  ProjectPriority,
  ProjectStatus,
} from '../types/dashboard';
import {
  CheckIcon,
  GlobeIcon,
  MonitorIcon,
  PlusIcon,
  SmartphoneIcon,
} from './Icons';
import { SkyvanceSelect, type SelectOption } from './SkyvanceSelect';
import { StatusBadge } from './StatusBadge';

interface ProjectDetailDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onEditProject?: (projectId: string) => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onAddMilestone: (projectId: string, title: string, dueDate?: string) => void;
  onDeleteMilestone: (projectId: string, milestoneId: string) => void;
  onDeleteProject: (id: string) => void;
}

const STATUS_OPTIONS: SelectOption<ProjectStatus>[] = [
  {
    value: 'On track',
    label: 'On track',
    icon: (
      <span className="h-2 w-2 rounded-full bg-[#C0FF00] shadow-[0_0_6px_rgba(192,255,0,0.75)]" />
    ),
  },
  {
    value: 'In review',
    label: 'In review',
    icon: (
      <span className="h-2 w-2 rounded-full border-[1.5px] border-[#C9CDD3]" />
    ),
  },
  {
    value: 'Delayed',
    label: 'Delayed',
    icon: (
      <span className="h-2 w-2 rounded-full bg-[#FF5A52] shadow-[0_0_6px_rgba(255,90,82,0.7)]" />
    ),
  },
];

const PRIORITY_OPTIONS: SelectOption<ProjectPriority>[] = [
  {
    value: 'High',
    label: 'High',
    icon: <span className="h-2 w-2 rounded-full bg-[#FF5A52]" />,
  },
  {
    value: 'Medium',
    label: 'Medium',
    icon: <span className="h-2 w-2 rounded-full bg-[#C0FF00]" />,
  },
  {
    value: 'Low',
    label: 'Low',
    icon: <span className="h-2 w-2 rounded-full bg-[#8C9199]" />,
  },
];

const CATEGORY_OPTIONS: SelectOption<Exclude<ProjectCategory, 'All'>>[] = [
  { value: 'Web', label: 'Web', icon: <GlobeIcon size={15} stroke="#C9CDD3" /> },
  {
    value: 'App',
    label: 'App',
    icon: <SmartphoneIcon size={15} stroke="#C9CDD3" />,
  },
  {
    value: 'ERP',
    label: 'ERP',
    icon: <MonitorIcon size={15} stroke="#C9CDD3" />,
  },
];

const ICON_BY_CATEGORY: Record<
  Exclude<ProjectCategory, 'All'>,
  ProjectItem['iconType']
> = {
  ERP: 'monitor',
  Web: 'globe',
  App: 'smartphone',
};

function formatInr(amount: number): string {
  return `₹${Math.max(0, amount).toLocaleString('en-IN')}`;
}

export const ProjectDetailDrawer: React.FC<ProjectDetailDrawerProps> = ({
  project,
  onClose,
  onEditProject,
  onUpdateProject,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onDeleteProject,
}) => {
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [newMilestoneDue, setNewMilestoneDue] = useState('');
  const [newTechTag, setNewTechTag] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setNewMilestoneTitle('');
    setNewMilestoneDue('');
    setNewTechTag('');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const doneCount = project.milestones.filter((m) => m.done).length;
  const pendingBalance = Math.max(0, project.budget - project.collected);
  const collectionPct =
    project.budget > 0
      ? Math.min(100, Math.round((project.collected / project.budget) * 100))
      : 0;

  const handleAddMilestoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    onAddMilestone(
      project.id,
      newMilestoneTitle.trim(),
      newMilestoneDue.trim() || undefined
    );
    setNewMilestoneTitle('');
    setNewMilestoneDue('');
  };

  const handleAddTechTag = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTechTag.trim();
    if (!trimmed) return;
    if (!project.techStack.includes(trimmed)) {
      onUpdateProject(project.id, {
        techStack: [...project.techStack, trimmed],
      });
    }
    setNewTechTag('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <motion.section
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-label={`Manage ${project.name}`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-[940px] flex-col overflow-hidden rounded-[28px] border border-[#282828] bg-[#121212] shadow-[0_32px_90px_rgba(0,0,0,0.92)]"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#282828] bg-[#141414] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="tile h-12 w-12 shrink-0 rounded-[16px]">
              {project.iconType === 'monitor' ? (
                <MonitorIcon size={22} stroke="#F2F3F5" />
              ) : project.iconType === 'smartphone' ? (
                <SmartphoneIcon size={22} stroke="#F2F3F5" />
              ) : (
                <GlobeIcon size={22} stroke="#F2F3F5" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="truncate text-[19px] font-extrabold text-[#FFFFFF] sm:text-[21px]">
                  {project.name}
                </h2>
                <StatusBadge status={project.status} />
                <span className="rounded-full border border-[#282828] bg-[#1D1D1D] px-2.5 py-0.5 text-[11px] font-bold text-[#C9CDD3]">
                  {project.priority} priority
                </span>
              </div>
              <p className="mt-0.5 truncate text-[13px] font-medium text-[#787878]">
                {project.client} · {project.category} · Due {project.deadline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#282828] bg-[#1E1E1E] text-[#F2F3F5] hover:bg-[#282828]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Two-Column Workspace */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Controls, Progress & Financials */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {/* Quick Properties */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <div className="mb-3 text-[13.5px] font-extrabold text-[#FFFFFF]">
                  Project Details
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <SkyvanceSelect
                    label="Status"
                    value={project.status}
                    options={STATUS_OPTIONS}
                    onChange={(status) => onUpdateProject(project.id, { status })}
                  />
                  <SkyvanceSelect
                    label="Priority"
                    value={project.priority}
                    options={PRIORITY_OPTIONS}
                    onChange={(priority) =>
                      onUpdateProject(project.id, { priority })
                    }
                  />
                  <SkyvanceSelect
                    label="Category"
                    value={project.category}
                    options={CATEGORY_OPTIONS}
                    onChange={(category) =>
                      onUpdateProject(project.id, {
                        category,
                        iconType: ICON_BY_CATEGORY[category],
                      })
                    }
                  />
                  <div>
                    <label className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]">
                      Deadline
                    </label>
                    <input
                      type="text"
                      value={project.deadline}
                      onChange={(e) =>
                        onUpdateProject(project.id, { deadline: e.target.value })
                      }
                      className="w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-4 py-3 text-[14px] font-semibold text-[#F2F3F5] outline-none focus:border-[#C0FF00]/65"
                    />
                  </div>
                </div>
              </div>

              {/* Overall Completion */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-extrabold text-[#FFFFFF]">
                    Overall completion
                  </span>
                  <span className="rounded-full bg-[#222222] px-2.5 py-0.5 text-[14px] font-extrabold text-[#C0FF00] tabular-nums">
                    {project.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={project.progress}
                  onChange={(e) =>
                    onUpdateProject(project.id, {
                      progress: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#C0FF00]"
                />
                <p className="mt-1.5 text-[12px] font-medium text-[#787878]">
                  {project.milestones.length > 0
                    ? `${doneCount} of ${project.milestones.length} milestones completed — toggling milestones syncs progress automatically.`
                    : 'Add milestones on the right to track completion automatically.'}
                </p>
              </div>

              {/* Financials */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-extrabold text-[#FFFFFF]">
                    Project Financials
                  </span>
                  <span className="rounded-full bg-[#222222] px-2.5 py-1 text-[11.5px] font-bold text-[#C0FF00]">
                    {collectionPct}% collected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12px] font-bold text-[#8C9199]">
                      Total budget (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={project.budget}
                      onChange={(e) =>
                        onUpdateProject(project.id, {
                          budget: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-3.5 py-2 text-[13.5px] font-bold text-[#F2F3F5] tabular-nums outline-none focus:border-[#C0FF00]/65"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] font-bold text-[#8C9199]">
                      Collected (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={project.collected}
                      onChange={(e) =>
                        onUpdateProject(project.id, {
                          collected: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full rounded-full border border-[#282828] bg-[#0E0E0E] px-3.5 py-2 text-[13.5px] font-bold text-[#F2F3F5] tabular-nums outline-none focus:border-[#C0FF00]/65"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="bar">
                    <i style={{ width: `${collectionPct}%` }} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[12px] font-semibold">
                    <span className="text-[#787878]">Pending balance</span>
                    <span className="text-[#F2F3F5] tabular-nums">
                      {formatInr(pendingBalance)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Client Location Map, Milestones, Scope & Tech Stack */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {/* Interactive Client Location Map */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-[#C0FF00]" />
                    <span className="text-[14px] font-extrabold text-[#FFFFFF]">
                      Client Location
                    </span>
                  </div>
                  {buildGoogleMapsUrl(
                    project.clientLocation || project.client,
                    project.clientCoordinates,
                    project.googleMapsUrl
                  ) && (
                    <a
                      href={
                        buildGoogleMapsUrl(
                          project.clientLocation || project.client,
                          project.clientCoordinates,
                          project.googleMapsUrl
                        ) ?? '#'
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#282828] bg-[#1E1E1E] px-3 py-1 text-[11.5px] font-bold text-[#C0FF00] transition hover:border-[#C0FF00]/60 hover:bg-[#282828]"
                    >
                      <span>Open Google Maps</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <LocationMap
                    key={project.id}
                    location={project.clientLocation || project.client}
                    coordinates={project.clientCoordinates || 'Tap Maps for directions'}
                    googleMapsUrl={project.googleMapsUrl}
                  />

                  <div className="min-w-0 flex-1 space-y-2 text-[12.5px]">
                    <div>
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-[#787878]">
                        Address / City
                      </span>
                      <span className="font-bold text-[#F2F3F5]">
                        {project.clientLocation || project.client}
                      </span>
                    </div>
                    {project.clientCoordinates && (
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#787878]">
                          Coordinates
                        </span>
                        <span className="font-mono font-semibold text-[#C9CDD3]">
                          {project.clientCoordinates}
                        </span>
                      </div>
                    )}
                    {project.clientContact && (
                      <div>
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#787878]">
                          Primary contact
                        </span>
                        <span className="font-semibold text-[#C9CDD3]">
                          {project.clientContact}
                          {project.clientPhone ? ` · ${project.clientPhone}` : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Milestones Checklist */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-extrabold text-[#FFFFFF]">
                    Milestones
                  </span>
                  <span className="rounded-full bg-[#222222] px-2.5 py-0.5 text-[12px] font-bold text-[#C9CDD3]">
                    {doneCount}/{project.milestones.length} done
                  </span>
                </div>

                {project.milestones.length === 0 ? (
                  <div className="rounded-[16px] border border-dashed border-[#282828] bg-[#111111] px-4 py-5 text-center text-[13px] font-medium text-[#787878]">
                    No milestones added yet. Break down this deliverable below.
                  </div>
                ) : (
                  <div className="divide-y divide-[#282828]">
                    {project.milestones.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-1"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleMilestone(project.id, m.id)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span className={`cb ${m.done ? 'dn' : ''}`}>
                            {m.done && <CheckIcon size={13} stroke="#0E0E0E" />}
                          </span>
                          <span
                            className={`min-w-0 flex-1 truncate text-[13.5px] font-semibold ${
                              m.done
                                ? 'text-[#787878] line-through'
                                : 'text-[#F2F3F5]'
                            }`}
                            title={m.title}
                          >
                            {m.title}
                          </span>
                        </button>
                        <div className="flex shrink-0 items-center gap-2">
                          {m.dueDate && (
                            <span className="rounded-full bg-[#222222] px-2.5 py-0.5 text-[11px] font-bold text-[#8C9199]">
                              {m.dueDate}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteMilestone(project.id, m.id)}
                            aria-label={`Delete milestone ${m.title}`}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-[#787878] hover:bg-[#282828] hover:text-[#FF5A52]"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleAddMilestoneSubmit}
                  className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#282828] pt-3"
                >
                  <input
                    type="text"
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    placeholder="Add new milestone..."
                    className="min-w-[170px] flex-1 rounded-full border border-[#282828] bg-[#0E0E0E] px-3.5 py-2 text-[13px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                  />
                  <input
                    type="text"
                    value={newMilestoneDue}
                    onChange={(e) => setNewMilestoneDue(e.target.value)}
                    placeholder="Due (28 Dec)"
                    className="w-28 rounded-full border border-[#282828] bg-[#0E0E0E] px-3 py-2 text-[13px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-full bg-[#C0FF00] px-4 py-2 text-[12.5px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                  >
                    <PlusIcon size={14} stroke="#0E0E0E" />
                    Add
                  </button>
                </form>
              </div>

              {/* Scope & Tech Stack */}
              <div className="rounded-[22px] border border-[#282828] bg-[#161616] p-4">
                <label className="mb-2 block text-[14px] font-extrabold text-[#FFFFFF]">
                  Project Scope & Notes
                </label>
                <textarea
                  rows={3}
                  value={project.description}
                  onChange={(e) =>
                    onUpdateProject(project.id, { description: e.target.value })
                  }
                  placeholder="Write project deliverables, repo notes, or client instructions..."
                  className="w-full resize-none rounded-[18px] border border-[#282828] bg-[#0E0E0E] p-3.5 text-[13px] font-medium leading-relaxed text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                />

                <div className="mt-3">
                  <span className="mb-2 block text-[12px] font-bold text-[#8C9199]">
                    Tech stack
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#282828] bg-[#1F1F1F] px-3 py-1 text-[12px] font-semibold text-[#C9CDD3]"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject(project.id, {
                              techStack: project.techStack.filter(
                                (t) => t !== tech
                              ),
                            })
                          }
                          aria-label={`Remove ${tech}`}
                          className="text-[#787878] hover:text-[#FFFFFF]"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <form onSubmit={handleAddTechTag} className="mt-2.5 flex gap-2">
                    <input
                      type="text"
                      value={newTechTag}
                      onChange={(e) => setNewTechTag(e.target.value)}
                      placeholder="Add tech (e.g. Supabase)..."
                      className="flex-1 rounded-full border border-[#282828] bg-[#0E0E0E] px-3.5 py-1.5 text-[12.5px] font-medium text-[#F2F3F5] placeholder-[#787878] outline-none focus:border-[#C0FF00]/65"
                    />
                    <button
                      type="submit"
                      className="rounded-full border border-[#282828] bg-[#222222] px-3.5 py-1.5 text-[12px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
                    >
                      Add tag
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-[#282828] bg-[#141414] px-5 py-4 sm:px-6">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#282828] bg-[#1D1D1D] px-4 py-2 text-[13px] font-bold text-[#FF7A73] hover:border-[#FF5A52]/50 hover:bg-[#281818]"
            >
              <Trash2 size={15} />
              Delete project
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onDeleteProject(project.id);
                  onClose();
                }}
                className="rounded-full bg-[#FF5A52] px-4 py-2 text-[13px] font-extrabold text-[#FFFFFF] hover:brightness-110"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-full border border-[#282828] bg-[#222222] px-3.5 py-2 text-[13px] font-bold text-[#C9CDD3]"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {onEditProject && (
              <button
                type="button"
                onClick={() => {
                  const id = project.id;
                  onClose();
                  onEditProject(id);
                }}
                className="min-h-[44px] rounded-full border border-[#282828] bg-[#1E1E1E] px-4 py-2 text-[13px] font-bold text-[#F2F3F5] hover:border-[#C0FF00]/60 hover:bg-[#282828]"
              >
                Edit full form
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-6 py-2 text-[13.5px] font-extrabold text-[#0E0E0E] hover:brightness-105"
            >
              Done
            </button>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
};
