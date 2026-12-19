import {
  Calendar,
  CalendarClock,
  ExternalLink,
  IndianRupee,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { STATUS_OPTIONS, formatDate, getFollowUpMeta } from '../utils/constants.js';

export function ApplicationCard({ application, onEdit, onDelete, onStatusChange, updatingId }) {
  const followUp = getFollowUpMeta(application.followUpDate, application.status);
  const isUpdating = updatingId === application._id;

  return (
    <article className="app-card">
      <div className="app-card__top">
        <div className="app-card__title-group">
          <div className="company-row">
            <h3 className="app-card__company">{application.company}</h3>
            <span className={`priority-badge priority-badge--${application.priority.toLowerCase()}`}>
              {application.priority}
            </span>
          </div>
          <p className="app-card__role">{application.role}</p>
        </div>

        <select
          className={`status-select status-select--${application.status.toLowerCase()}`}
          value={application.status}
          disabled={isUpdating}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          aria-label={`Status for ${application.company} ${application.role}`}
        >
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="app-card__meta">
        <span className="meta-chip">{application.workMode}</span>
        {application.location && (
          <span className="meta-item">
            <MapPin size={14} aria-hidden="true" />
            {application.location}
          </span>
        )}
        {application.salary && (
          <span className="meta-item">
            <IndianRupee size={14} aria-hidden="true" />
            {application.salary}
          </span>
        )}
        {application.appliedDate && (
          <span className="meta-item">
            <Calendar size={14} aria-hidden="true" />
            Applied {formatDate(application.appliedDate)}
          </span>
        )}
      </div>

      {followUp && (
        <div className={`followup-banner followup-banner--${followUp.tone}`}>
          <CalendarClock size={14} aria-hidden="true" />
          <span>{followUp.label}</span>
        </div>
      )}

      {application.notes && <p className="app-card__notes">{application.notes}</p>}

      <div className="app-card__footer">
        <div>
          {application.jobUrl ? (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-btn"
            >
              <ExternalLink size={14} aria-hidden="true" />
              Job posting
            </a>
          ) : (
            <span className="muted-text">No link attached</span>
          )}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.company} application`}
            title="Edit"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.company} application`}
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
