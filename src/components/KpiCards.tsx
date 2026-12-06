import React from 'react';
import { ArrowUpIcon, ClientsIcon, InvoicesIcon, ProjectsIcon } from './Icons';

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
  return (
    <section
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      aria-label="Key performance metrics"
    >
      <div className="kc dk p-4 xl:p-5">
        <div className="kh">
          <span className="truncate">Active projects</span>
          <span className="ki">
            <ProjectsIcon size={18} stroke="#FFFFFF" />
          </span>
        </div>
        <div className="kv">{activeProjectsCount}</div>
        <div className="kn truncate">{startedThisMonthCount} started this month</div>
      </div>

      <div className="kc p-4 xl:p-5">
        <div className="kh">
          <span className="truncate">Clients</span>
          <span className="ki">
            <ClientsIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">{clientsCount}</div>
        <div className="kn truncate">3 new this quarter</div>
      </div>

      <div className="kc p-4 xl:p-5">
        <div className="kh">
          <span className="truncate">Revenue (Dec)</span>
          <span className="ki">
            <InvoicesIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">{revenueFormatted}</div>
        <div className="kn flex flex-wrap items-center gap-1.5">
          <span className="ch">
            <ArrowUpIcon size={12} stroke="#C0FF00" />
            14%
          </span>
          <span>vs last month</span>
        </div>
      </div>

      <div className="kc p-4 xl:p-5">
        <div className="kh">
          <span className="truncate">Pending invoices</span>
          <span className="ki">
            <InvoicesIcon size={18} stroke="#C9CDD3" />
          </span>
        </div>
        <div className="kv">{pendingInvoicesFormatted}</div>
        <div className="kn truncate">{pendingInvoicesCount} invoices waiting</div>
      </div>
    </section>
  );
};
