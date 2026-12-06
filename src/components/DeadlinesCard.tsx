import React from 'react';
import type { DeadlineItem } from '../types/dashboard';

interface DeadlinesCardProps {
  deadlines: DeadlineItem[];
}

export const DeadlinesCard: React.FC<DeadlinesCardProps> = ({ deadlines }) => {
  return (
    <div className="dkc p-4 xl:p-5">
      <div className="h3 mb-1.5">Deadlines this week</div>
      {deadlines.map((item) => (
        <div className="dr" key={item.id}>
          <div className="dt">
            {item.day}
            <small>{item.month}</small>
          </div>
          <div className="min-w-0 flex-1 text-[14px] font-bold leading-snug">
            {item.title}
          </div>
        </div>
      ))}
    </div>
  );
};
