import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { ProjectCategory, ProjectItem, ProjectStatus } from '../types/dashboard';
import {
  CalendarIcon,
  GlobeIcon,
  KebabIcon,
  MonitorIcon,
  SmartphoneIcon,
} from './Icons';
import { StatusBadge } from './StatusBadge';
import { WordsPullUp } from './WordsPullUp';

interface ActiveProjectsCardProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  onCategoryChange: (cat: ProjectCategory) => void;
  searchQuery: string;
  onOpenProject?: (id: string) => void;
  onUpdateProjectProgress: (id: string, delta: number) => void;
  onUpdateProjectStatus: (id: string, status: ProjectStatus) => void;
  onDeleteProject: (id: string) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'Web', 'App', 'ERP'];

function renderProjectIcon(iconType: ProjectItem['iconType']) {
  if (iconType === 'monitor') return <MonitorIcon size={20} stroke="#F2F3F5" />;
  if (iconType === 'smartphone') return <SmartphoneIcon size={20} stroke="#F2F3F5" />;
  return <GlobeIcon size={20} stroke="#F2F3F5" />;
}

export const ActiveProjectsCard: React.FC<ActiveProjectsCardProps> = ({
  projects,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onOpenProject,
  onUpdateProjectProgress,
  onUpdateProjectStatus,
  onDeleteProject,
}) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const activeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openMenuId) return;

    const handleOutside = (event: PointerEvent) => {
      if (
        activeMenuRef.current &&
        !activeMenuRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuId]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter((project) => {
    const matchesCategory =
      activeCategory === 'All' || project.category === activeCategory;
    const matchesSearch =
      !normalizedQuery ||
      project.name.toLowerCase().includes(normalizedQuery) ||
      project.client.toLowerCase().includes(normalizedQuery) ||
      project.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
      className="cd p-4 xl:p-5"
    >
      <div className="ch2">
        <div className="h3">
          <WordsPullUp text="Active projects" />
        </div>
        <div className="tabs" role="tablist" aria-label="Filter projects by category">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={activeCategory === category}
              className={activeCategory === category ? 'on' : ''}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="border-t border-[#282828] py-10 text-center">
          <p className="text-[15px] font-bold text-[#F2F3F5]">
            No matching projects found
          </p>
          <p className="mt-1 text-[13px] font-medium text-[#787878]">
            Try switching the category filter or clearing the search query.
          </p>
        </div>
      ) : (
        filteredProjects.map((project, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.42,
              delay: 0.18 + idx * 0.055,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="pr grid grid-cols-[minmax(0,1fr)_auto_38px] items-center gap-x-3 gap-y-2.5 border-t border-[#282828] py-3.5 md:grid-cols-[minmax(0,1.95fr)_minmax(120px,1.15fr)_112px_104px_38px] xl:gap-x-4"
            key={project.id}
          >
            <button
              type="button"
              onClick={() => onOpenProject?.(project.id)}
              className="group flex min-w-0 items-center gap-3 text-left"
            >
              <span className="tile transition group-hover:border-[#C0FF00]/50">
                {renderProjectIcon(project.iconType)}
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className="pn truncate transition group-hover:text-[#C0FF00]"
                  title={project.name}
                >
                  {project.name}
                </div>
              </div>
            </button>

            <div className="min-w-0">
              <div className="pp">
                <span>Progress</span>
                <span className="text-[#C9CDD3]">{project.progress}%</span>
              </div>
              <div className="bar">
                <motion.i
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.24 + idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    width: `${project.progress}%`,
                    transformOrigin: 'left center',
                  }}
                />
              </div>
            </div>

            <div className="dl col-span-2 col-start-2 justify-self-end md:col-span-1 md:col-start-auto md:justify-self-start">
              <CalendarIcon size={15} stroke="#8C9199" />
              <span>{project.deadline}</span>
            </div>

            <StatusBadge
              status={project.status}
              className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start"
            />

            <div
              ref={openMenuId === project.id ? activeMenuRef : undefined}
              className="relative col-start-3 row-start-1 flex justify-end md:col-start-auto md:row-start-auto"
            >
              <button
                type="button"
                className="kb"
                aria-label={`Project actions for ${project.name}`}
                aria-expanded={openMenuId === project.id}
                onClick={() =>
                  setOpenMenuId((prev) => (prev === project.id ? null : project.id))
                }
              >
                <KebabIcon size={18} fill="#8C9199" />
              </button>

              {openMenuId === project.id && (
                <div className="absolute right-0 top-[42px] z-30 w-44 rounded-[18px] border border-[#282828] bg-[#1A1A1A] p-1.5 shadow-[0_16px_38px_rgba(0,0,0,0.72)]">
                  {onOpenProject && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenProject(project.id);
                        setOpenMenuId(null);
                      }}
                      className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#FFFFFF] hover:bg-[#282828]"
                    >
                      Open project details
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProjectProgress(project.id, 10);
                      setOpenMenuId(null);
                    }}
                    className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#F2F3F5] hover:bg-[#282828]"
                  >
                    +10% Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProjectStatus(project.id, 'On track');
                      setOpenMenuId(null);
                    }}
                    className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#C0FF00] hover:bg-[#282828]"
                  >
                    Mark On track
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProjectStatus(project.id, 'In review');
                      setOpenMenuId(null);
                    }}
                    className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#C9CDD3] hover:bg-[#282828]"
                  >
                    Mark In review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProjectStatus(project.id, 'Delayed');
                      setOpenMenuId(null);
                    }}
                    className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#FF7A73] hover:bg-[#282828]"
                  >
                    Mark Delayed
                  </button>
                  <div className="my-1 h-px bg-[#282828]" />
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteProject(project.id);
                      setOpenMenuId(null);
                    }}
                    className="w-full rounded-[12px] px-3 py-2 text-left text-[13px] font-bold text-[#FCA5A5] hover:bg-[#2A1818]"
                  >
                    Remove project
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))
      )}
    </motion.div>
  );
};
