import React, { useMemo, useState } from 'react';
import { LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import type {
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
} from '../types/dashboard';
import {
  ArrowUpIcon,
  CalendarIcon,
  GlobeIcon,
  InvoicesIcon,
  MonitorIcon,
  PlusIcon,
  ProjectsIcon,
  SmartphoneIcon,
  TasksIcon,
} from './Icons';
import { ProjectDetailDrawer } from './ProjectDetailDrawer';
import { SkyvanceSelect, type SelectOption } from './SkyvanceSelect';
import { StatusBadge } from './StatusBadge';

interface ProjectsViewProps {
  projects: ProjectItem[];
  searchQuery: string;
  onOpenNewProject: () => void;
  onEditProject?: (projectId: string) => void;
  onUpdateProject: (id: string, patch: Partial<ProjectItem>) => void;
  onToggleMilestone: (projectId: string, milestoneId: string) => void;
  onAddMilestone: (projectId: string, title: string, dueDate?: string) => void;
  onDeleteMilestone: (projectId: string, milestoneId: string) => void;
  onDeleteProject: (id: string) => void;
}

type StatusFilter = 'All' | ProjectStatus;
type SortOption = 'progress-desc' | 'budget-desc' | 'name-asc';
type ViewMode = 'grid' | 'list';

const CATEGORIES: ProjectCategory[] = ['All', 'Web', 'App', 'ERP'];

const STATUS_FILTER_OPTIONS: SelectOption<StatusFilter>[] = [
  { value: 'All', label: 'All statuses' },
  {
    value: 'On track',
    label: 'On track',
    icon: <span className="h-2 w-2 rounded-full bg-[#C0FF00]" />,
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
    icon: <span className="h-2 w-2 rounded-full bg-[#FF5A52]" />,
  },
];

const SORT_OPTIONS: SelectOption<SortOption>[] = [
  { value: 'progress-desc', label: 'Progress: High → Low' },
  { value: 'budget-desc', label: 'Budget: High → Low' },
  { value: 'name-asc', label: 'Name: A → Z' },
];

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function renderProjectIcon(iconType: ProjectItem['iconType']) {
  if (iconType === 'monitor') return <MonitorIcon size={20} stroke="#F2F3F5" />;
  if (iconType === 'smartphone') return <SmartphoneIcon size={20} stroke="#F2F3F5" />;
  return <GlobeIcon size={20} stroke="#F2F3F5" />;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  searchQuery,
  onOpenNewProject,
  onEditProject,
  onUpdateProject,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onDeleteProject,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('progress-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  const stats = useMemo(() => {
    const total = projects.length;
    const web = projects.filter((p) => p.category === 'Web').length;
    const app = projects.filter((p) => p.category === 'App').length;
    const erp = projects.filter((p) => p.category === 'ERP').length;

    const avgProgress =
      total > 0
        ? Math.round(projects.reduce((acc, p) => acc + p.progress, 0) / total)
        : 0;

    const totalBudget = projects.reduce((acc, p) => acc + p.budget, 0);
    const totalCollected = projects.reduce((acc, p) => acc + p.collected, 0);
    const collectedPct =
      totalBudget > 0 ? Math.round((totalCollected / totalBudget) * 100) : 0;

    const delayed = projects.filter((p) => p.status === 'Delayed').length;
    const inReview = projects.filter((p) => p.status === 'In review').length;

    const totalMilestones = projects.reduce(
      (acc, p) => acc + p.milestones.length,
      0
    );
    const doneMilestones = projects.reduce(
      (acc, p) => acc + p.milestones.filter((m) => m.done).length,
      0
    );

    return {
      total,
      web,
      app,
      erp,
      avgProgress,
      totalBudget,
      totalCollected,
      collectedPct,
      delayed,
      inReview,
      attention: delayed + inReview,
      totalMilestones,
      doneMilestones,
    };
  }, [projects]);

  const categoryCounts = useMemo<Record<ProjectCategory, number>>(
    () => ({
      All: projects.length,
      Web: projects.filter((p) => p.category === 'Web').length,
      App: projects.filter((p) => p.category === 'App').length,
      ERP: projects.filter((p) => p.category === 'ERP').length,
    }),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = projects.filter((project) => {
      const matchCategory =
        categoryFilter === 'All' || project.category === categoryFilter;
      const matchStatus =
        statusFilter === 'All' || project.status === statusFilter;
      const matchQuery =
        !q ||
        project.name.toLowerCase().includes(q) ||
        project.client.toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q)) ||
        project.description.toLowerCase().includes(q);
      return matchCategory && matchStatus && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'progress-desc') return b.progress - a.progress;
      if (sortBy === 'budget-desc') return b.budget - a.budget;
      return a.name.localeCompare(b.name);
    });
  }, [projects, categoryFilter, statusFilter, searchQuery, sortBy]);

  return (
    <div className="flex flex-col gap-4">
      {/* Portfolio Summary KPIs */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Projects portfolio metrics"
      >
        <div className="kc dk p-4 xl:p-5">
          <div className="kh">
            <span className="truncate">Total projects</span>
            <span className="ki">
              <ProjectsIcon size={18} stroke="#FFFFFF" />
            </span>
          </div>
          <div className="kv">{stats.total}</div>
          <div className="kn truncate">
            {stats.web} Web · {stats.app} App · {stats.erp} ERP
          </div>
        </div>

        <div className="kc p-4 xl:p-5">
          <div className="kh">
            <span className="truncate">Avg. completion</span>
            <span className="ki">
              <TasksIcon size={18} stroke="#C9CDD3" />
            </span>
          </div>
          <div className="kv">{stats.avgProgress}%</div>
          <div className="kn truncate">
            {stats.doneMilestones} of {stats.totalMilestones} milestones done
          </div>
        </div>

        <div className="kc p-4 xl:p-5">
          <div className="kh">
            <span className="truncate">Portfolio value</span>
            <span className="ki">
              <InvoicesIcon size={18} stroke="#C9CDD3" />
            </span>
          </div>
          <div className="kv">{formatInr(stats.totalBudget)}</div>
          <div className="kn flex flex-wrap items-center gap-1.5">
            <span className="ch">
              <ArrowUpIcon size={12} stroke="#C0FF00" />
              {stats.collectedPct}%
            </span>
            <span>{formatInr(stats.totalCollected)} collected</span>
          </div>
        </div>

        <div className="kc p-4 xl:p-5">
          <div className="kh">
            <span className="truncate">Needs attention</span>
            <span className="ki">
              <SlidersHorizontal size={17} color="#C9CDD3" />
            </span>
          </div>
          <div className="kv">{stats.attention}</div>
          <div className="kn truncate">
            {stats.delayed} delayed · {stats.inReview} in review
          </div>
        </div>
      </section>

      {/* Filters & View Toolbar */}
      <div className="cd flex flex-wrap items-center justify-between gap-3 p-4 xl:p-5">
        <div className="tabs" role="tablist" aria-label="Project categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={categoryFilter === cat}
              className={categoryFilter === cat ? 'on' : ''}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat} ({categoryCounts[cat]})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SkyvanceSelect
            label="Filter by status"
            hideLabel
            compact
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS}
            onChange={setStatusFilter}
            className="w-40"
          />

          <SkyvanceSelect
            label="Sort projects"
            hideLabel
            compact
            value={sortBy}
            options={SORT_OPTIONS}
            onChange={setSortBy}
            className="w-48"
          />

          <div
            className="flex items-center gap-1 rounded-full border border-[#282828] bg-[#0E0E0E] p-1"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={`flex h-8 w-9 items-center justify-center rounded-full transition ${
                viewMode === 'grid'
                  ? 'bg-[#F2F3F5] text-[#0E0E0E]'
                  : 'text-[#8C9199] hover:text-[#FFFFFF]'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={`flex h-8 w-9 items-center justify-center rounded-full transition ${
                viewMode === 'list'
                  ? 'bg-[#F2F3F5] text-[#0E0E0E]'
                  : 'text-[#8C9199] hover:text-[#FFFFFF]'
              }`}
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="cd flex flex-col items-center justify-center gap-3 py-14 text-center">
          <p className="text-[16px] font-extrabold text-[#FFFFFF]">
            No projects match your current filters
          </p>
          <p className="max-w-md text-[13.5px] font-medium text-[#787878]">
            Adjust the category, status filter, or search bar — or launch a fresh
            project into your workspace.
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setStatusFilter('All');
              }}
              className="rounded-full border border-[#282828] bg-[#222222] px-5 py-2 text-[13.5px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
            >
              Reset filters
            </button>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-2 rounded-full bg-[#C0FF00] px-5 py-2 text-[13.5px] font-extrabold text-[#0E0E0E] hover:brightness-105"
            >
              <PlusIcon size={16} stroke="#0E0E0E" />
              New project
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Mode */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const doneMilestones = project.milestones.filter((m) => m.done).length;
            return (
              <article
                key={project.id}
                className="cd flex flex-col gap-4 p-4 transition hover:border-[#3A3D42] xl:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="tile">{renderProjectIcon(project.iconType)}</span>
                    <div className="min-w-0">
                      <h3
                        className="truncate text-[15.5px] font-extrabold text-[#FFFFFF]"
                        title={project.name}
                      >
                        {project.name}
                      </h3>
                      <p
                        className="truncate text-[12.5px] font-medium text-[#787878]"
                        title={project.client}
                      >
                        {project.client}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={project.status} className="shrink-0" />
                </div>

                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-[#282828] bg-[#222222] px-2.5 py-0.5 text-[11px] font-bold text-[#F2F3F5]">
                      {project.category}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        project.priority === 'High'
                          ? 'border-[#FF5A52]/30 bg-[#221616] text-[#FCA5A5]'
                          : 'border-[#282828] bg-[#1A1A1A] text-[#8C9199]'
                      }`}
                    >
                      {project.priority}
                    </span>
                    {project.isDraft && (
                      <span className="rounded-full border border-[#C0FF00]/35 bg-[#1B220B] px-2.5 py-0.5 text-[11px] font-bold text-[#C0FF00]">
                        Draft
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-[#787878]">
                    {doneMilestones}/{project.milestones.length} milestones
                  </span>
                </div>

                <div>
                  <div className="pp">
                    <span>Progress</span>
                    <span className="text-[#F2F3F5] tabular-nums">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="bar">
                    <i style={{ width: `${project.progress}%` }} />
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#282828] pt-3.5">
                  <div className="flex items-center gap-2.5 text-[12.5px] font-bold text-[#C9CDD3]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarIcon size={14} stroke="#8C9199" />
                      {project.deadline}
                    </span>
                    <span className="text-[#787878]">·</span>
                    <span className="tabular-nums text-[#F2F3F5]">
                      {formatInr(project.budget)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className="rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-4 py-1.5 text-[12px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                  >
                    Manage
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* List Mode */
        <div className="cd p-4 xl:p-5">
          <div className="hidden pb-2 text-[11.5px] font-bold uppercase tracking-wider text-[#787878] lg:grid lg:grid-cols-[minmax(0,1.8fr)_64px_96px_92px_minmax(100px,1fr)_78px_106px_80px] lg:gap-3">
            <span>Project</span>
            <span>Type</span>
            <span>Milestones</span>
            <span>Budget</span>
            <span>Progress</span>
            <span>Deadline</span>
            <span>Status</span>
            <span className="text-right">Action</span>
          </div>

          {filteredProjects.map((project) => {
            const doneMilestones = project.milestones.filter((m) => m.done).length;
            return (
              <div
                key={project.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[#282828] py-3.5 lg:grid-cols-[minmax(0,1.8fr)_64px_96px_92px_minmax(100px,1fr)_78px_106px_80px]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="tile">{renderProjectIcon(project.iconType)}</span>
                  <div className="min-w-0 flex-1">
                    <div className="pn truncate" title={project.name}>
                      {project.name}
                    </div>
                    <div className="pc truncate" title={project.client}>
                      {project.client}
                    </div>
                  </div>
                </div>

                <div className="hidden text-[13px] font-bold text-[#C9CDD3] lg:block">
                  {project.category}
                </div>

                <div className="hidden text-[13px] font-semibold text-[#8C9199] lg:block">
                  {doneMilestones}/{project.milestones.length} done
                </div>

                <div className="hidden text-[13px] font-bold text-[#F2F3F5] tabular-nums lg:block">
                  {formatInr(project.budget)}
                </div>

                <div className="col-span-2 min-w-0 lg:col-span-1">
                  <div className="pp lg:hidden">
                    <span>
                      Progress · {formatInr(project.budget)} · {project.deadline}
                    </span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="bar flex-1">
                      <i style={{ width: `${project.progress}%` }} />
                    </div>
                    <span className="hidden text-[12px] font-bold text-[#C9CDD3] tabular-nums lg:inline">
                      {project.progress}%
                    </span>
                  </div>
                </div>

                <div className="hidden text-[13px] font-bold text-[#C9CDD3] lg:flex lg:items-center lg:gap-1.5">
                  <CalendarIcon size={14} stroke="#8C9199" />
                  {project.deadline}
                </div>

                <div className="col-start-2 row-start-1 justify-self-end lg:col-start-auto lg:row-start-auto lg:justify-self-start">
                  <StatusBadge status={project.status} />
                </div>

                <div className="col-span-2 flex justify-end lg:col-span-1">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className="rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-4 py-1.5 text-[12px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                  >
                    Manage
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProjectDetailDrawer
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onEditProject={onEditProject}
        onUpdateProject={onUpdateProject}
        onToggleMilestone={onToggleMilestone}
        onAddMilestone={onAddMilestone}
        onDeleteMilestone={onDeleteMilestone}
        onDeleteProject={onDeleteProject}
      />
    </div>
  );
};
