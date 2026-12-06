import React from 'react';
import type { TaskItem } from '../types/dashboard';
import { CheckIcon } from './Icons';

interface TasksCardProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
}

export const TasksCard: React.FC<TasksCardProps> = ({ tasks, onToggleTask }) => {
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="cd p-4 xl:p-5">
      <div className="ch2">
        <div className="h3">Today&apos;s tasks</div>
        <span className="pc">
          {doneCount} of {tasks.length} done
        </span>
      </div>

      {tasks.map((task) => (
        <button
          key={task.id}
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
        </button>
      ))}
    </div>
  );
};
