import React from 'react';
import { motion } from 'motion/react';
import type { NavSection } from '../types/dashboard';
import { WordsPullUp } from './WordsPullUp';

interface SectionPlaceholderProps {
  section: Exclude<NavSection, 'dashboard' | 'projects' | 'vault'>;
  onBackToDashboard: () => void;
}

const SECTION_META: Record<
  Exclude<NavSection, 'dashboard' | 'projects' | 'vault'>,
  { title: string; subtitle: string; badge: string }
> = {
  clients: {
    title: 'Clients Directory',
    subtitle:
      'Manage agency client profiles, contracts, primary contacts, and payment history here.',
    badge: 'Module ready for full spec',
  },
  tasks: {
    title: 'Tasks & Sprints',
    subtitle:
      'Daily to-do lists, team task assignments, priorities, and recurring checklists will live here.',
    badge: 'Module ready for full spec',
  },
  invoices: {
    title: 'Invoices & Billing',
    subtitle:
      'Generate GST invoices, track pending payouts, and send automated reminders from here.',
    badge: 'Module ready for full spec',
  },
  reports: {
    title: 'Revenue & Reports',
    subtitle:
      'Monthly cashflow breakdowns, project profitability, and client retention reports will appear here.',
    badge: 'Module ready for full spec',
  },
  settings: {
    title: 'Agency Settings',
    subtitle:
      'Configure Skyvance branding, profile preferences, team access, and notification rules here.',
    badge: 'Module ready for full spec',
  },
};

export const SectionPlaceholder: React.FC<SectionPlaceholderProps> = ({
  section,
  onBackToDashboard,
}) => {
  const meta = SECTION_META[section];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
      className="cd flex flex-col items-start gap-4 p-5 xl:p-6"
    >
      <span className="sc border border-[#8C9199]/35 bg-[#282828] text-[#C9CDD3]">
        {meta.badge}
      </span>
      <div className="min-w-0">
        <h2 className="text-[22px] font-extrabold text-[#FFFFFF] xl:text-[24px]">
          <WordsPullUp text={meta.title} />
        </h2>
        <p className="mt-1.5 max-w-[580px] text-[14px] font-medium text-[#787878] xl:text-[14.5px]">
          {meta.subtitle}
        </p>
      </div>
      <button
        type="button"
        onClick={onBackToDashboard}
        className="rounded-full border border-white/70 bg-gradient-to-br from-[#FFFFFF] via-[#F2F3F5] to-[#C9CDD3] px-5 py-2.5 text-[14px] font-extrabold text-[#0E0E0E] hover:brightness-105"
      >
        Back to Dashboard
      </button>
    </motion.div>
  );
};
