import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BriefcaseBusiness, Plus, RefreshCw } from 'lucide-react';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchStats,
  updateApplication,
} from './api/applications.js';
import { ApplicationCard } from './components/ApplicationCard.jsx';
import { ApplicationModal } from './components/ApplicationModal.jsx';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { FilterBar } from './components/FilterBar.jsx';
import { StatsGrid } from './components/StatsGrid.jsx';

function escapeCsv(value) {
  const s = String(value ?? '');
  if (/[,"\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

const INITIAL_FILTERS = {
  status: 'All',
  priority: 'All',
  workMode: 'All',
  search: '',
  sort: 'newest',
};

const EMPTY_STATS = {
  total: 0,
  byStatus: { Saved: 0, Applied: 0, Interview: 0, Offer: 0, Rejected: 0 },
  upcomingFollowUps: 0,
  responseRate: 0,
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone });
    window.clearTimeout(window.__trackflowToastTimer);
    window.__trackflowToastTimer = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(filters.search.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, statsRes] = await Promise.all([
        fetchApplications({
          status: filters.status,
          priority: filters.priority,
          workMode: filters.workMode,
          search: debouncedSearch,
          sort: filters.sort,
        }),
        fetchStats(),
      ]);
      setApplications(listRes.data || []);
      setStats(statsRes.data || EMPTY_STATS);
    } catch (err) {
      setError(err.message || 'Failed to load applications.');
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.priority, filters.workMode, filters.sort, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  };

  const handleOpenCreate = () => {
    setEditingApp(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSubmitting(true);
    try {
      if (editingApp?._id) {
        await updateApplication(editingApp._id, payload);
        showToast('Application updated successfully.');
      } else {
        await createApplication(payload);
        showToast('Application added to tracker.');
      }
      setModalOpen(false);
      setEditingApp(null);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await updateApplication(id, { status: nextStatus });
      showToast(`Status updated to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setDeleteTarget(null);
      showToast('Application removed.');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not delete application.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters =
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.workMode !== 'All' ||
    debouncedSearch !== '';

  const handleExportCsv = useCallback(() => {
    const cols = ['Company', 'Role', 'Status', 'Priority', 'Work Mode', 'Location', 'Applied Date', 'Follow-Up Date', 'Job URL', 'Notes'];
    const rows = applications.map((app) => [
      app.company ?? '',
      app.role ?? '',
      app.status ?? '',
      app.priority ?? '',
      app.workMode ?? '',
      app.location ?? '',
      app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : '',
      app.followUpDate ? new Date(app.followUpDate).toLocaleDateString() : '',
      app.jobUrl ?? '',
      app.notes ?? '',
    ]);
    const csv = [cols.join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trackflow-applications.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [applications]);

  return (
    <div className="page">
      <header className="header">
        <div className="container header__inner">
          <div className="brand">
            <div className="brand__logo">
              <BriefcaseBusiness size={20} aria-hidden="true" />
            </div>
            <div>
              <h1 className="brand__name">TrackFlow</h1>
              <p className="brand__subtitle">Job Application Tracker</p>
            </div>
          </div>

          <button type="button" className="btn btn--primary" onClick={handleOpenCreate}>
            <Plus size={17} />
            Add Application
          </button>
        </div>
      </header>

      <main className="container main">
        <StatsGrid stats={stats} loading={loading && stats.total === 0} />

        <FilterBar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          statusCounts={stats}
          applications={applications}
          onExportCsv={handleExportCsv}
        />

        {error && (
          <div className="alert alert--error error-banner" role="alert">
            <div className="error-banner__msg">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button type="button" className="btn btn--secondary btn--sm" onClick={loadData}>
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="cards-grid" aria-busy="true" aria-label="Loading applications">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card" />
            ))}
          </div>
        ) : !error && applications.length === 0 ? (
          <section className="empty-state">
            <BriefcaseBusiness size={36} className="empty-state__icon" aria-hidden="true" />
            <h2>{hasFilters ? 'No matching applications' : 'No applications tracked yet'}</h2>
            <p>
              {hasFilters
                ? 'Try clearing your filters or searching with a different keyword.'
                : 'Start tracking internships and jobs in one place so you never miss a follow-up.'}
            </p>
            {hasFilters ? (
              <button type="button" className="btn btn--secondary" onClick={handleResetFilters}>
                Clear Filters
              </button>
            ) : (
              <button type="button" className="btn btn--primary" onClick={handleOpenCreate}>
                <Plus size={16} />
                Add Your First Application
              </button>
            )}
          </section>
        ) : (
          <>
            <div className="results-bar">
              <span>
                Showing <strong>{applications.length}</strong>{' '}
                {applications.length === 1 ? 'application' : 'applications'}
              </span>
            </div>
            <section className="cards-grid" aria-label="Job applications list">
              {applications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                  onStatusChange={handleStatusChange}
                  updatingId={updatingId}
                />
              ))}
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          TrackFlow — Built with MongoDB, Express.js, React.js & Node.js
        </div>
      </footer>

      <ApplicationModal
        isOpen={modalOpen}
        initialData={editingApp}
        onClose={() => !submitting && setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      />

      <ConfirmDialog
        target={deleteTarget}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />

      {toast && (
        <div className={`toast toast--${toast.tone}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}