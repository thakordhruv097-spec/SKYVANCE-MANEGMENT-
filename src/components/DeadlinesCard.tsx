import React from 'react';
import { motion } from 'motion/react';
import type { DeadlineItem } from '../types/dashboard';
import { WordsPullUp } from './WordsPullUp';

interface DeadlinesCardProps {
  deadlines: DeadlineItem[];
}

export const DeadlinesCard: React.FC<DeadlinesCardProps> = ({ deadlines }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="dkc p-4 xl:p-5"
    >
      <div className="h3 mb-1.5">
        <WordsPullUp text="Deadlines this week" />
      </div>
      {deadlines.map((item, idx) => (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.4,
            delay: 0.28 + idx * 0.06,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="dr"
          key={item.id}
        >
          <div className="dt">
            {item.day}
            <small>{item.month}</small>
          </div>
          <div className="min-w-0 flex-1 text-[14px] font-bold leading-snug">
            {item.title}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};
