import { Download, Search, X } from 'lucide-react';
import {
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  WORK_MODE_OPTIONS,
} from '../utils/constants.js';

export function FilterBar({
  filters,
  onChange,
  onReset,
  statusCounts,
  applications = [],
  onExportCsv,
}) {
  const hasActiveFilters =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.workMode !== 'All' ||
    filters.search.trim() !== '' ||
    filters.sort !== 'newest';

  const statusTabs = ['All', ...STATUS_OPTIONS];

  return (
    <section className="filter-panel" aria-label="Filter applications">
      <div className="status-pills" role="tablist" aria-label="Filter by status">
        {statusTabs.map((status) => {
          const isActive = filters.status === status;
          const count = status === 'All' ? statusCounts.total : statusCounts.byStatus[status] || 0;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`pill ${isActive ? 'pill--active' : ''}`}
              onClick={() => onChange('status', status)}
            >
              <span>{status}</span>
              <span className="pill-count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="filter-controls">
        <div className="search-wrap">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="input search-input"
            placeholder="Search company, role, location, or notes..."
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            aria-label="Search applications"
          />
        </div>

        <select
          className="select"
          value={filters.priority}
          onChange={(e) => onChange('priority', e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All priorities</option>
          {PRIORITY_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p} priority
            </option>
          ))}
        </select>

        <select
          className="select"
          value={filters.workMode}
          onChange={(e) => onChange('workMode', e.target.value)}
          aria-label="Filter by work mode"
        >
          <option value="All">All work modes</option>
          {WORK_MODE_OPTIONS.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={filters.sort}
          onChange={(e) => onChange('sort', e.target.value)}
          aria-label="Sort applications"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Sort: {opt.label}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn--ghost" onClick={onReset}>
            <X size={15} />
            Reset
          </button>
        )}

        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={onExportCsv}
          disabled={applications.length === 0}
          aria-label="Export current view as CSV"
          title="Export current view as CSV"
        >
          <Download size={15} aria-hidden="true" />
          Export CSV
        </button>
      </div>
    </section>
  );
}