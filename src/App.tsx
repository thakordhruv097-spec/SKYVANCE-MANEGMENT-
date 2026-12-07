import { useState } from 'react';
import { ActiveProjectsCard } from './components/ActiveProjectsCard';
import { ClientsCard } from './components/ClientsCard';
import { DeadlinesCard } from './components/DeadlinesCard';
import { KpiCards } from './components/KpiCards';
import { LoginPage } from './components/LoginPage';
import { NewProjectPage } from './components/NewProjectPage';
import { ProjectDetailDrawer } from './components/ProjectDetailDrawer';
import { ProjectsView } from './components/ProjectsView';
import { RevenueCard } from './components/RevenueCard';
import { SectionPlaceholder } from './components/SectionPlaceholder';
import { Sidebar } from './components/Sidebar';
import { TasksCard } from './components/TasksCard';
import { TopBar } from './components/TopBar';
import { VaultView } from './components/VaultView';
import {
  INITIAL_CLIENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_VAULT_FOLDERS,
  INITIAL_VAULT_ITEMS,
  REVENUE_HISTORY,
  WEEKLY_DEADLINES,
} from './data/mockData';
import type {
  NavSection,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  VaultFolderItem,
  VaultItem,
} from './types/dashboard';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('skyvance_auth') === '1';
    } catch {
      return false;
    }
  });
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [vaultFolders, setVaultFolders] = useState<VaultFolderItem[]>(
    INITIAL_VAULT_FOLDERS
  );
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(INITIAL_VAULT_ITEMS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [projectForm, setProjectForm] = useState<
    | { mode: 'create'; returnTo: NavSection }
    | { mode: 'edit'; projectId: string; returnTo: NavSection }
    | null
  >(null);
  const [openedProjectId, setOpenedProjectId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const addedProjectsDelta = projects.length - INITIAL_PROJECTS.length;
  const activeProjectsCount = Math.max(0, 7 + addedProjectsDelta);
  const startedThisMonthCount = Math.max(0, 2 + Math.max(0, addedProjectsDelta));

  const ICON_BY_CATEGORY: Record<
    Exclude<ProjectCategory, 'All'>,
    ProjectItem['iconType']
  > = {
    ERP: 'monitor',
    Web: 'globe',
    App: 'smartphone',
  };

  const handleOpenNewProject = () => {
    setProjectForm((curr) => ({
      mode: 'create',
      returnTo: curr?.returnTo ?? activeSection,
    }));
  };

  const handleOpenEditProject = (projectId: string) => {
    setProjectForm({
      mode: 'edit',
      projectId,
      returnTo: activeSection,
    });
  };

  const handleSaveProjectForm = (
    payload: Omit<ProjectItem, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setProjects((prev) =>
        prev.map((proj) => (proj.id === existingId ? { ...proj, ...payload } : proj))
      );
      setProjectForm(null);
      setActiveSection('projects');
      showToast(
        payload.isDraft
          ? `Saved draft "${payload.name}"`
          : `Updated "${payload.name}"`
      );
      return;
    }

    const newItem: ProjectItem = {
      ...payload,
      id: `proj-${Date.now()}`,
    };
    setProjects((prev) => [newItem, ...prev]);
    setProjectForm(null);
    setActiveSection('projects');
    showToast(
      payload.isDraft
        ? `Saved draft "${newItem.name}"`
        : `Created "${newItem.name}"`
    );
  };

  const handleUpdateProject = (id: string, patch: Partial<ProjectItem>) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== id) return proj;
        const nextCategory = patch.category ?? proj.category;
        const nextIcon =
          patch.iconType ??
          (patch.category ? ICON_BY_CATEGORY[nextCategory] : proj.iconType);
        return { ...proj, ...patch, iconType: nextIcon };
      })
    );
  };

  const handleToggleMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextMilestones = proj.milestones.map((ms) =>
          ms.id === milestoneId ? { ...ms, done: !ms.done } : ms
        );
        const doneCount = nextMilestones.filter((ms) => ms.done).length;
        const nextProgress =
          nextMilestones.length > 0
            ? Math.round((doneCount / nextMilestones.length) * 100)
            : proj.progress;
        return {
          ...proj,
          milestones: nextMilestones,
          progress: nextProgress,
        };
      })
    );
  };

  const handleAddMilestone = (
    projectId: string,
    title: string,
    dueDate?: string
  ) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextMilestones = [
          ...proj.milestones,
          {
            id: `ms-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: cleanTitle,
            done: false,
            dueDate: dueDate?.trim() || undefined,
          },
        ];
        const doneCount = nextMilestones.filter((ms) => ms.done).length;
        return {
          ...proj,
          milestones: nextMilestones,
          progress: Math.round((doneCount / nextMilestones.length) * 100),
        };
      })
    );
    showToast(`Added milestone "${cleanTitle}"`);
  };

  const handleDeleteMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const nextMilestones = proj.milestones.filter(
          (ms) => ms.id !== milestoneId
        );
        const doneCount = nextMilestones.filter((ms) => ms.done).length;
        const nextProgress =
          nextMilestones.length > 0
            ? Math.round((doneCount / nextMilestones.length) * 100)
            : proj.progress;
        return {
          ...proj,
          milestones: nextMilestones,
          progress: nextProgress,
        };
      })
    );
  };

  const handleUpdateProjectProgress = (id: string, delta: number) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== id) return proj;
        const nextProgress = Math.min(100, Math.max(0, proj.progress + delta));
        return { ...proj, progress: nextProgress };
      })
    );
  };

  const handleUpdateProjectStatus = (id: string, status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === id ? { ...proj, status } : proj))
    );
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((proj) => proj.id !== id));
    showToast('Project removed from active list');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleAddVaultItems = (newItems: Omit<VaultItem, 'id'>[]) => {
    const baseTime = Date.now();
    const stamped: VaultItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `doc-${baseTime}-${idx}`,
    }));
    setVaultItems((prev) => [...stamped, ...prev]);
    showToast(
      stamped.length === 1
        ? `Uploaded "${stamped[0].title}"`
        : `Uploaded ${stamped.length} documents`
    );
  };

  const handleUpdateVaultItem = (
    id: string,
    updates: Partial<Omit<VaultItem, 'id'>>
  ) => {
    setVaultItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
    showToast('Document updated');
  };

  const handleDeleteVaultItem = (id: string) => {
    setVaultItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Document deleted');
  };

  const handleBulkDeleteVaultItems = (ids: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setVaultItems((prev) => prev.filter((item) => !idSet.has(item.id)));
    showToast(
      ids.length === 1 ? 'Document deleted' : `Deleted ${ids.length} documents`
    );
  };

  const handleMoveVaultItems = (ids: string[], targetPath: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    setVaultItems((prev) =>
      prev.map((item) =>
        idSet.has(item.id) ? { ...item, folderPath: targetPath } : item
      )
    );
    const destName = targetPath[targetPath.length - 1] ?? 'Vault';
    showToast(
      ids.length === 1
        ? `Moved document to "${destName}"`
        : `Moved ${ids.length} documents to "${destName}"`
    );
  };

  const handleCopyVaultItems = (ids: string[], targetPath: string[]) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    const now = Date.now();
    const sameFolder = (a: string[], b: string[]) =>
      a.length === b.length && a.every((seg, i) => seg === b[i]);

    setVaultItems((prev) => {
      const copies: VaultItem[] = prev
        .filter((item) => idSet.has(item.id))
        .map((item, idx) => ({
          ...item,
          id: `doc-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          title: sameFolder(item.folderPath, targetPath)
            ? `${item.title} (Copy)`
            : item.title,
          folderPath: targetPath,
        }));
      return [...copies, ...prev];
    });
    const destName = targetPath[targetPath.length - 1] ?? 'Vault';
    showToast(
      ids.length === 1
        ? `Copied document to "${destName}"`
        : `Copied ${ids.length} documents to "${destName}"`
    );
  };

  const handleCreateVaultFolder = (name: string, parentPath: string[]) => {
    const newFolder: VaultFolderItem = {
      id: `fld-${Date.now()}`,
      name,
      parentPath,
    };
    setVaultFolders((prev) => [...prev, newFolder]);
    showToast(`Created folder "${name}"`);
  };

  const handleRenameVaultFolder = (id: string, newName: string) => {
    const clean = newName.trim();
    if (!clean) return;
    const target = vaultFolders.find((f) => f.id === id);
    if (!target || target.name === clean) return;

    const oldPath = [...target.parentPath, target.name];
    const nextPath = [...target.parentPath, clean];
    const hasPrefix = (prefix: string[], full: string[]) =>
      full.length >= prefix.length &&
      prefix.every((seg, idx) => full[idx] === seg);

    setVaultFolders((prev) =>
      prev.map((folder) => {
        if (folder.id === id) {
          return { ...folder, name: clean };
        }
        if (hasPrefix(oldPath, folder.parentPath)) {
          return {
            ...folder,
            parentPath: [...nextPath, ...folder.parentPath.slice(oldPath.length)],
          };
        }
        return folder;
      })
    );

    setVaultItems((prev) =>
      prev.map((item) =>
        hasPrefix(oldPath, item.folderPath)
          ? {
              ...item,
              folderPath: [...nextPath, ...item.folderPath.slice(oldPath.length)],
            }
          : item
      )
    );

    showToast(`Renamed folder to "${clean}"`);
  };

  const handleDeleteVaultFolder = (id: string) => {
    setVaultFolders((prev) => prev.filter((f) => f.id !== id));
    showToast('Empty folder removed');
  };

  const handleLoginSuccess = ({
    email,
    remember,
  }: {
    email: string;
    remember: boolean;
  }) => {
    try {
      if (remember) {
        window.localStorage.setItem('skyvance_auth', '1');
      } else {
        window.localStorage.removeItem('skyvance_auth');
      }
    } catch {
      // Ignore storage access errors in restricted modes
    }
    setIsAuthenticated(true);
    showToast(`Welcome back — signed in as ${email}`);
  };

  const handleLogout = () => {
    try {
      window.localStorage.removeItem('skyvance_auth');
    } catch {
      // Ignore storage access errors in restricted modes
    }
    setOpenedProjectId(null);
    setProjectForm(null);
    setMobileMenuOpen(false);
    setIsAuthenticated(false);
  };

  const handleSelectRecentClient = (filterTerm: string, fullName: string) => {
    setProjectForm(null);
    setActiveSection('dashboard');
    if (searchQuery.trim().toLowerCase() === filterTerm.toLowerCase()) {
      setSearchQuery('');
      showToast('Cleared client filter');
    } else {
      setSearchQuery(filterTerm);
      showToast(`Filtered by ${fullName}`);
    }
  };

  const editingProject =
    projectForm?.mode === 'edit'
      ? projects.find((proj) => proj.id === projectForm.projectId) ?? null
      : null;

  const openedProject =
    projects.find((proj) => proj.id === openedProjectId) ?? null;

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#0E0E0E] lg:flex lg:h-screen lg:overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 45% at 55% 0%, rgba(40, 40, 40, 0.42), #0E0E0E 70%)',
      }}
    >
      <Sidebar
        activeSection={projectForm ? 'projects' : activeSection}
        onSelectSection={(section) => {
          setOpenedProjectId(null);
          setProjectForm(null);
          setSearchQuery('');
          setActiveSection(section);
        }}
        onSelectRecentClient={handleSelectRecentClient}
        activeClientFilter={searchQuery}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="flex min-w-0 flex-1 flex-col gap-4 overflow-x-hidden p-4 pb-8 lg:h-screen lg:overflow-y-auto xl:p-6 xl:pb-8">
        {(Boolean(projectForm) ||
          (activeSection !== 'vault' && activeSection !== 'projects')) && (
          <TopBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenNewProject={() => {
              setOpenedProjectId(null);
              handleOpenNewProject();
            }}
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            showDashboardControls={activeSection === 'dashboard' && !projectForm}
            showSearch={!projectForm}
            searchPlaceholder={
              activeSection === 'dashboard'
                ? 'Search projects, clients...'
                : `Search ${activeSection}...`
            }
          />
        )}

        {projectForm ? (
          <NewProjectPage
            key={
              projectForm.mode === 'edit'
                ? `edit-${projectForm.projectId}`
                : 'create-new'
            }
            mode={projectForm.mode}
            initialProject={editingProject}
            existingClients={INITIAL_CLIENTS}
            onSaveProject={handleSaveProjectForm}
            onCancel={() => {
              const target = projectForm.returnTo;
              setProjectForm(null);
              setActiveSection(target);
            }}
            onGoToProjects={() => {
              setProjectForm(null);
              setActiveSection('projects');
            }}
          />
        ) : activeSection === 'dashboard' ? (
          <>
            <KpiCards
              activeProjectsCount={activeProjectsCount}
              startedThisMonthCount={startedThisMonthCount}
              clientsCount={12}
              revenueFormatted="₹1,85,000"
              pendingInvoicesFormatted="₹64,000"
              pendingInvoicesCount={4}
            />

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-8">
                <ActiveProjectsCard
                  projects={projects}
                  activeCategory={activeCategory}
                  onCategoryChange={setActiveCategory}
                  searchQuery={searchQuery}
                  onOpenProject={setOpenedProjectId}
                  onUpdateProjectProgress={handleUpdateProjectProgress}
                  onUpdateProjectStatus={handleUpdateProjectStatus}
                  onDeleteProject={handleDeleteProject}
                />
              </div>

              <div className="flex min-w-0 flex-col gap-4 xl:col-span-4">
                <RevenueCard
                  history={REVENUE_HISTORY}
                  currentMonthFormatted="₹1,85,000"
                />
                <DeadlinesCard deadlines={WEEKLY_DEADLINES} />
              </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
              <div className="min-w-0 xl:col-span-8">
                <ClientsCard clients={INITIAL_CLIENTS} searchQuery={searchQuery} />
              </div>
              <div className="min-w-0 xl:col-span-4">
                <TasksCard tasks={tasks} onToggleTask={handleToggleTask} />
              </div>
            </div>

            <div className="ft">Sample data for design preview</div>
          </>
        ) : activeSection === 'projects' ? (
          <ProjectsView
            projects={projects}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenNewProject={handleOpenNewProject}
            onOpenProject={setOpenedProjectId}
          />
        ) : activeSection === 'vault' ? (
          <VaultView
            items={vaultItems}
            folders={vaultFolders}
            clients={INITIAL_CLIENTS}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onAddVaultItems={handleAddVaultItems}
            onUpdateVaultItem={handleUpdateVaultItem}
            onDeleteVaultItem={handleDeleteVaultItem}
            onBulkDeleteVaultItems={handleBulkDeleteVaultItems}
            onMoveVaultItems={handleMoveVaultItems}
            onCopyVaultItems={handleCopyVaultItems}
            onCreateFolder={handleCreateVaultFolder}
            onRenameFolder={handleRenameVaultFolder}
            onDeleteFolder={handleDeleteVaultFolder}
            onNotify={showToast}
          />
        ) : (
          <SectionPlaceholder
            key={activeSection}
            section={activeSection}
            onBackToDashboard={() => setActiveSection('dashboard')}
          />
        )}
      </main>

      <ProjectDetailDrawer
        project={openedProject}
        onClose={() => setOpenedProjectId(null)}
        onEditProject={(projectId) => {
          setOpenedProjectId(null);
          handleOpenEditProject(projectId);
        }}
        onUpdateProject={handleUpdateProject}
        onToggleMilestone={handleToggleMilestone}
        onAddMilestone={handleAddMilestone}
        onDeleteMilestone={handleDeleteMilestone}
        onDeleteProject={handleDeleteProject}
      />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-full border border-[#8C9199]/40 bg-[#282828] px-5 py-3 text-[13.5px] font-bold text-[#FFFFFF] shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
