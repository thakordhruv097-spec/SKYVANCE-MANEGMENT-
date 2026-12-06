import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpIcon, ClientsIcon, InvoicesIcon, ProjectsIcon } from './Icons';
import { WordsPullUp } from './WordsPullUp';

interface KpiCardsProps {
  activeProjectsCount: number;
  startedThisMonthCount: number;
  clientsCount: number;
  revenueFormatted: string;
  pendingInvoicesFormatted: string;
  pendingInvoicesCount: number;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  activeProjectsCount,
  startedThisMonthCount,
  clientsCount,
  revenueFormatted,
  pendingInvoicesFormatted,
  pendingInvoicesCount,
}) => {
  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Key performance metrics"
    >
      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0, ease }}
        className="kc dk p-4 xl:p-5"
      >
        <div className="kh">
          <span className="truncate">Active projects</span>
          <span className="ki">
            <ProjectsIcon size={18} stroke="#FFFFFF" />
          </span>
        </div>
        <div className="kv">
          <WordsPullUp text={String(activeProjectsCount)} />
        </div>
        <div className="kn truncate">{startedThisMonthCount} started this month</div>
      </motion.div>

      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.07, ease }}
        className="kc p-4 xl:p-5"
      >
        <div className="kh">
          <span className="truncate">Clients</span>
          <span className="ki">
            <ClientsIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">
          <WordsPullUp text={String(clientsCount)} />
        </div>
        <div className="kn truncate">3 new this quarter</div>
      </motion.div>

      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.14, ease }}
        className="kc p-4 xl:p-5"
      >
        <div className="kh">
          <span className="truncate">Revenue (Dec)</span>
          <span className="ki">
            <InvoicesIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">
          <WordsPullUp text={revenueFormatted} />
        </div>
        <div className="kn flex flex-wrap items-center gap-1.5">
          <span className="ch">
            <ArrowUpIcon size={12} stroke="#C0FF00" />
            14%
          </span>
          <span>vs last month</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.21, ease }}
        className="kc p-4 xl:p-5"
      >
        <div className="kh">
          <span className="truncate">Pending invoices</span>
          <span className="ki">
            <InvoicesIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">
          <WordsPullUp text={pendingInvoicesFormatted} />
        </div>
        <div className="kn truncate">{pendingInvoicesCount} invoices waiting</div>
      </motion.div>
    </section>
  );
};
