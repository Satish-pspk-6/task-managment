import React from 'react';
import { MapPin, Paperclip, Pencil, Trash2 } from 'lucide-react';
import WeatherBadge from './WeatherBadge.jsx';

const PRIORITY_COLOR = { HIGH: 'var(--coral)', MEDIUM: 'var(--amber)', LOW: 'var(--teal)' };
const STATUS_CLASS = { PENDING: 'pending', IN_PROGRESS: 'progress', DONE: 'done' };
const STATUS_TEXT = { PENDING: 'PENDING', IN_PROGRESS: 'IN PROGRESS', DONE: 'DONE' };
const STATUS_CYCLE = { PENDING: 'IN_PROGRESS', IN_PROGRESS: 'DONE', DONE: 'PENDING' };

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : null;

export const TaskCard = ({ task, weather, onEdit, onDelete, onCycleStatus }) => {
  return (
    <div className="card" style={{ '--prio-color': PRIORITY_COLOR[task.priority] }}>
      <div className="card-top">
        <h3>{task.title}</h3>
        <button
          className={`status-tag ${STATUS_CLASS[task.status]}`}
          onClick={() => onCycleStatus?.(task, STATUS_CYCLE[task.status])}
          title="Click to advance status"
        >
          <span className="dot" />
          {STATUS_TEXT[task.status]}
        </button>
      </div>

      {task.description && <p className="desc">{task.description}</p>}

      <div className="meta-row">
        {task.dueDate && <span className="meta-pill">{formatDate(task.dueDate)}</span>}

        {task.location && (
          <span className="meta-pill">
            <MapPin />
            {task.location}
          </span>
        )}

        <WeatherBadge weather={weather} />

        {task.fileUrl && (
          <a href={task.fileUrl} target="_blank" rel="noopener noreferrer" className="meta-pill attach">
            <Paperclip />
            Attachment
          </a>
        )}
      </div>

      <div className="card-foot">
        <span className="prio-label">{task.priority}</span>
        <div className="card-actions">
          <button onClick={() => onEdit?.(task)} aria-label="Edit task">
            <Pencil size={14} />
          </button>
          <button onClick={() => onDelete?.(task)} aria-label="Delete task">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
