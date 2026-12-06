import React from 'react';
import { motion } from 'motion/react';
import type { TaskItem } from '../types/dashboard';
import { CheckIcon } from './Icons';
import { WordsPullUp } from './WordsPullUp';

interface TasksCardProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
}

export const TasksCard: React.FC<TasksCardProps> = ({ tasks, onToggleTask }) => {
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="cd p-4 xl:p-5"
    >
      <div className="ch2">
        <div className="h3">
          <WordsPullUp text="Today's tasks" />
        </div>
        <span className="pc">
          {doneCount} of {tasks.length} done
        </span>
      </div>

      {tasks.map((task, idx) => (
        <motion.button
          key={task.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.38,
            delay: 0.32 + idx * 0.05,
            ease: [0.16, 1, 0.3, 1],
          }}
          type="button"
          className="tk"
          onClick={() => onToggleTask(task.id)}
          aria-pressed={task.done}
        >
          <span className={`cb ${task.done ? 'dn' : ''}`}>
            {task.done && <CheckIcon size={13} stroke="#0E0E0E" />}
          </span>
          <span
            className="min-w-0 flex-1 leading-snug"
            style={
              task.done
                ? { textDecoration: 'line-through', color: '#787878' }
                : undefined
            }
          >
            {task.title}
          </span>
        </motion.button>
      ))}
    </motion.div>
  );
};
