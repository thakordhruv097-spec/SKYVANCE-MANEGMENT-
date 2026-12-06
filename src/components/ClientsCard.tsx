import React from 'react';
import { motion } from 'motion/react';
import type { ClientItem } from '../types/dashboard';
import { StatusBadge } from './StatusBadge';
import { WordsPullUp } from './WordsPullUp';

interface ClientsCardProps {
  clients: ClientItem[];
  searchQuery: string;
}

export const ClientsCard: React.FC<ClientsCardProps> = ({
  clients,
  searchQuery,
}) => {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleClients = normalizedQuery
    ? clients.filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedQuery) ||
          c.paymentStatus.toLowerCase().includes(normalizedQuery)
      )
    : clients;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
      className="cd p-4 xl:p-5"
    >
      <div className="ch2">
        <div className="h3">
          <WordsPullUp text="Clients" />
        </div>
        <span className="pc">Payment status</span>
      </div>

      {visibleClients.length === 0 ? (
        <div className="py-8 text-center text-[13.5px] font-medium text-[#787878]">
          No clients match &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {visibleClients.map((client, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.3 + idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="cc"
              key={client.id}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="ca" style={{ background: client.avatarBg }}>
                  {client.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="pn truncate" title={client.name}>
                    {client.name}
                  </div>
                  <div className="pc">
                    {client.projectsCount}{' '}
                    {client.projectsCount === 1 ? 'project' : 'projects'}
                  </div>
                </div>
              </div>
              <StatusBadge
                status={client.paymentStatus}
                className="self-start"
              />
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
