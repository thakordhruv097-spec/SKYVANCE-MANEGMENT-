import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { RevenueMonth } from '../types/dashboard';
import { WordsPullUp } from './WordsPullUp';

interface RevenueCardProps {
  history: RevenueMonth[];
  currentMonthFormatted: string;
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export const RevenueCard: React.FC<RevenueCardProps> = ({
  history,
  currentMonthFormatted,
}) => {
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const maxAmount = Math.max(...history.map((item) => item.amount), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="cd p-4 xl:p-5"
    >
      <div className="ch2">
        <div className="h3">
          <WordsPullUp text="Revenue" />
        </div>
        <span className="pc">Last 6 months</span>
      </div>
      <div
        className="kv flex flex-wrap items-baseline gap-x-2"
        style={{ fontSize: 'clamp(1.375rem, 1.6vw, 1.625rem)' }}
      >
        <WordsPullUp text={currentMonthFormatted} />
        <span className="pc">this month</span>
      </div>

      <div className="bars" aria-label="Monthly revenue chart">
        {history.map((item, idx) => {
          const barHeight = Math.max(
            24,
            Math.round((item.amount / maxAmount) * 102)
          );
          return (
            <div
              key={item.month}
              className={`bc ${item.highlighted ? 'hl' : ''}`}
              onMouseEnter={() => setHoveredMonth(item.month)}
              onMouseLeave={() => setHoveredMonth(null)}
            >
              {hoveredMonth === item.month && (
                <div className="pointer-events-none absolute -top-8 z-10 whitespace-nowrap rounded-full border border-[#C9CDD3]/40 bg-[#F2F3F5] px-2.5 py-1 text-[11px] font-extrabold text-[#0E0E0E] shadow-md">
                  {formatInr(item.amount)}
                </div>
              )}
              <motion.i
                initial={{ scaleY: 0, opacity: 0.25 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{
                  duration: 0.65,
                  delay: 0.24 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{
                  height: `${barHeight}px`,
                  transformOrigin: 'bottom center',
                }}
                aria-label={`${item.month}: ${formatInr(item.amount)}`}
              />
              {item.month}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
