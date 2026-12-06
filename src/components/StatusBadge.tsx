import React from 'react';
import type { PaymentStatus, ProjectStatus } from '../types/dashboard';

export type BadgeStatus = ProjectStatus | PaymentStatus;

interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

const STATUS_VARIANT: Record<BadgeStatus, 'ok' | 'rv' | 'dly'> = {
  'On track': 'ok',
  Paid: 'ok',
  'Advance paid': 'ok',
  'In review': 'rv',
  Pending: 'rv',
  Delayed: 'dly',
  Overdue: 'dly',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = '',
}) => {
  const variant = STATUS_VARIANT[status];

  return (
    <span className={`sc ${variant} ${className}`.trim()}>
      <span className="sc-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
