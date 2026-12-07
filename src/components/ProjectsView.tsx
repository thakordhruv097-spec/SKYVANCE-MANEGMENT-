import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, List, Menu, SlidersHorizontal, X } from 'lucide-react';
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
  SearchIcon,
  SmartphoneIcon,
  TasksIcon,
} from './Icons';
import { SkyvanceSelect, type SelectOption } from './SkyvanceSelect';
import { StatusBadge } from './StatusBadge';
import { WordsPullUp } from './WordsPullUp';

interface ProjectsViewProps {
  projects: ProjectItem[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onOpenNewProject: () => void;
  onOpenProject: (id: string) => void;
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
  onSearchChange,
  onOpenMobileMenu,
  onOpenNewProject,
  onOpenProject,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('progress-desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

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
        project.status.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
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

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Unified Projects Top Header: Title + Badge opposite Search + New project */}
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="ib order-1 shrink-0 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={20} color="#F2F3F5" />
        </button>

        <label className="sr order-2 min-w-0 flex-1 sm:w-64 sm:flex-initial lg:order-2 lg:ml-auto lg:w-64 xl:w-72">
          <SearchIcon size={18} stroke="#8C9199" />
          <span className="sr-only">Search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects, status, tech stack..."
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#8C9199] hover:bg-[#282828] hover:text-[#FFFFFF]"
            >
              <X size={14} />
            </button>
          )}
        </label>

        <div className="order-3 flex basis-full min-w-0 items-center gap-3 lg:order-1 lg:basis-auto">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-white/[0.14] bg-gradient-to-b from-[#2A2D33] via-[#17181C] to-[#0D0E10] shadow-[0_10px_24px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.22)]"
          >
            <ProjectsIcon
              size={21}
              stroke="#F2F3F5"
              accentColor="#C0FF00"
              strokeWidth={1.9}
            />
          </span>
          <h2 className="flex items-center text-[24px] font-extrabold leading-none tracking-tight text-[#FFFFFF] sm:text-[26px]">
            <WordsPullUp text="Projects" className="leading-none" />
          </h2>
          <div className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.11] bg-gradient-to-b from-[#202227] to-[#121316] px-3.5 shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C0FF00] shadow-[0_0_8px_rgba(192,255,0,0.85)]"
            />
            {hasSearch ? (
              <span className="flex items-baseline gap-1.5">
                <span className="text-[12.5px] font-extrabold tabular-nums text-[#C0FF00]">
                  {filteredProjects.length}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#A1A6AE]">
                  Found
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span className="inline-flex items-baseline gap-1.5">
                  <span className="text-[12.5px] font-extrabold tabular-nums text-[#C0FF00]">
                    {stats.total}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#C9CDD3]">
                    {stats.total === 1 ? 'Project' : 'Projects'}
                  </span>
                </span>
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNewProject}
          className="nw order-4 shrink-0 lg:order-3"
        >
          <PlusIcon size={17} stroke="#0E0E0E" strokeWidth={2.5} />
          <span>New project</span>
        </button>
      </header>

      {/* Portfolio Summary KPIs */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Projects portfolio metrics"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.0, ease: [0.16, 1, 0.3, 1] }}
          className="kc dk p-4 xl:p-5"
        >
          <div className="kh">
            <span className="truncate">Total projects</span>
            <span className="ki">
              <ProjectsIcon size={18} stroke="#FFFFFF" />
            </span>
          </div>
          <div className="kv">
            <WordsPullUp text={String(stats.total)} />
          </div>
          <div className="kn truncate">
            {stats.web} Web · {stats.app} App · {stats.erp} ERP
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="kc p-4 xl:p-5"
        >
          <div className="kh">
            <span className="truncate">Avg. completion</span>
            <span className="ki">
              <TasksIcon size={18} stroke="#C9CDD3" />
            </span>
          </div>
          <div className="kv">
            <WordsPullUp text={`${stats.avgProgress}%`} />
          </div>
          <div className="kn truncate">
            {stats.doneMilestones} of {stats.totalMilestones} milestones done
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="kc p-4 xl:p-5"
        >
          <div className="kh">
            <span className="truncate">Portfolio value</span>
            <span className="ki">
              <InvoicesIcon size={18} stroke="#C9CDD3" />
            </span>
          </div>
          <div className="kv">
            <WordsPullUp text={formatInr(stats.totalBudget)} />
          </div>
          <div className="kn flex flex-wrap items-center gap-1.5">
            <span className="ch">
              <ArrowUpIcon size={12} stroke="#C0FF00" />
              {stats.collectedPct}%
            </span>
            <span>{formatInr(stats.totalCollected)} collected</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="kc p-4 xl:p-5"
        >
          <div className="kh">
            <span className="truncate">Needs attention</span>
            <span className="ki">
              <SlidersHorizontal size={17} color="#C9CDD3" />
            </span>
          </div>
          <div className="kv">
            <WordsPullUp text={String(stats.attention)} />
          </div>
          <div className="kn truncate">
            {stats.delayed} delayed · {stats.inReview} in review
          </div>
        </motion.div>
      </section>

      {/* Filters & View Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="cd flex flex-wrap items-center justify-between gap-3 p-4 xl:p-5"
      >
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
      </motion.div>

      {/* Empty State */}
      {filteredProjects.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="cd flex flex-col items-center justify-center gap-3 py-14 text-center"
        >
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
        </motion.div>
      ) : viewMode === 'grid' ? (
        /* Grid Mode */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProjects.map((project, idx) => {
            const doneMilestones = project.milestones.filter((m) => m.done).length;
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.44,
                  delay: 0.14 + Math.min(idx, 8) * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="cd flex flex-col gap-4 p-4 transition hover:border-[#3A3D42] xl:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="group flex min-w-0 items-center gap-3 text-left"
                  >
                    <span className="tile transition group-hover:border-[#C0FF00]/50">
                      {renderProjectIcon(project.iconType)}
                    </span>
                    <div className="min-w-0">
                      <h3
                        className="truncate text-[15.5px] font-extrabold text-[#FFFFFF] transition group-hover:text-[#C0FF00]"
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
                  </button>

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
                    <motion.i
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: 0.68,
                        delay: 0.22 + Math.min(idx, 8) * 0.05,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{
                        width: `${project.progress}%`,
                        transformOrigin: 'left center',
                      }}
                    />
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
                    onClick={() => onOpenProject(project.id)}
                    className="rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-4 py-1.5 text-[12px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                  >
                    Manage
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        /* List Mode */
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="cd p-4 xl:p-5"
        >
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

          {filteredProjects.map((project, idx) => {
            const doneMilestones = project.milestones.filter((m) => m.done).length;
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.38,
                  delay: 0.16 + Math.min(idx, 10) * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-[#282828] py-3.5 lg:grid-cols-[minmax(0,1.8fr)_64px_96px_92px_minmax(100px,1fr)_78px_106px_80px]"
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="group flex min-w-0 items-center gap-3 text-left"
                >
                  <span className="tile transition group-hover:border-[#C0FF00]/50">
                    {renderProjectIcon(project.iconType)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="pn truncate transition group-hover:text-[#C0FF00]" title={project.name}>
                      {project.name}
                    </div>
                    <div className="pc truncate" title={project.client}>
                      {project.client}
                    </div>
                  </div>
                </button>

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
                      <motion.i
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: 0.65,
                          delay: 0.2 + Math.min(idx, 10) * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{
                          width: `${project.progress}%`,
                          transformOrigin: 'left center',
                        }}
                      />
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
                    onClick={() => onOpenProject(project.id)}
                    className="rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-4 py-1.5 text-[12px] font-extrabold text-[#0E0E0E] hover:brightness-105"
                  >
                    Manage
                  </button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};
