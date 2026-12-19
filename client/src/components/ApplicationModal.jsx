import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  EMPTY_FORM,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  WORK_MODE_OPTIONS,
  toDateInputValue,
} from '../utils/constants.js';

function validateForm(form) {
  const errors = {};
  if (!form.company.trim()) errors.company = 'Company name is required';
  if (!form.role.trim()) errors.role = 'Job role is required';
  if (form.jobUrl.trim() && !/^https?:\/\/.+/i.test(form.jobUrl.trim())) {
    errors.jobUrl = 'URL must start with http:// or https://';
  }
  if (form.notes.length > 2000) errors.notes = 'Notes must be at most 2000 characters';
  return errors;
}

export function ApplicationModal({ isOpen, initialData, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const isEdit = Boolean(initialData?._id);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        company: initialData.company || '',
        role: initialData.role || '',
        status: initialData.status || 'Applied',
        priority: initialData.priority || 'Medium',
        workMode: initialData.workMode || 'Remote',
        location: initialData.location || '',
        salary: initialData.salary || '',
        jobUrl: initialData.jobUrl || '',
        appliedDate: toDateInputValue(initialData.appliedDate),
        followUpDate: toDateInputValue(initialData.followUpDate),
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        appliedDate: new Date().toISOString().slice(0, 10),
      });
    }
    setErrors({});
    setServerError('');
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      jobUrl: form.jobUrl.trim(),
      notes: form.notes.trim(),
      appliedDate: form.appliedDate || null,
      followUpDate: form.followUpDate || null,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (Array.isArray(err.details)) {
        const fieldErrors = {};
        err.details.forEach((d) => {
          fieldErrors[d.field] = d.message;
        });
        setErrors(fieldErrors);
      }
      setServerError(err.message || 'Could not save application.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => !submitting && onClose()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal__header">
          <h2 id="modal-title">{isEdit ? 'Edit Application' : 'Add Job Application'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal__form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="alert alert--error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-grid">
            <label className="field">
              <span>Company *</span>
              <input
                type="text"
                className={`input ${errors.company ? 'input--error' : ''}`}
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="e.g. Frigga Cloud"
                maxLength={100}
                autoFocus
              />
              {errors.company && <small className="field-error">{errors.company}</small>}
            </label>

            <label className="field">
              <span>Role *</span>
              <input
                type="text"
                className={`input ${errors.role ? 'input--error' : ''}`}
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="e.g. Software Developer Intern"
                maxLength={120}
              />
              {errors.role && <small className="field-error">{errors.role}</small>}
            </label>

            <label className="field">
              <span>Status</span>
              <select
                className="select"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Priority</span>
              <select
                className="select"
                value={form.priority}
                onChange={(e) => updateField('priority', e.target.value)}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Work Mode</span>
              <select
                className="select"
                value={form.workMode}
                onChange={(e) => updateField('workMode', e.target.value)}
              >
                {WORK_MODE_OPTIONS.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Location</span>
              <input
                type="text"
                className="input"
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Bengaluru, IN"
                maxLength={120}
              />
            </label>

            <label className="field">
              <span>Salary / Stipend</span>
              <input
                type="text"
                className="input"
                value={form.salary}
                onChange={(e) => updateField('salary', e.target.value)}
                placeholder="e.g. ₹40,000 / mo"
                maxLength={60}
              />
            </label>

            <label className="field">
              <span>Job Posting URL</span>
              <input
                type="url"
                className={`input ${errors.jobUrl ? 'input--error' : ''}`}
                value={form.jobUrl}
                onChange={(e) => updateField('jobUrl', e.target.value)}
                placeholder="https://company.com/careers"
                maxLength={500}
              />
              {errors.jobUrl && <small className="field-error">{errors.jobUrl}</small>}
            </label>

            <label className="field">
              <span>Applied Date</span>
              <input
                type="date"
                className="input"
                value={form.appliedDate}
                onChange={(e) => updateField('appliedDate', e.target.value)}
              />
            </label>

            <label className="field">
              <span>Follow-up Date</span>
              <input
                type="date"
                className="input"
                value={form.followUpDate}
                onChange={(e) => updateField('followUpDate', e.target.value)}
              />
            </label>
          </div>

          <label className="field">
            <span>Notes</span>
            <textarea
              rows={3}
              className={`textarea ${errors.notes ? 'input--error' : ''}`}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Interview feedback, referral contact, prep reminders..."
              maxLength={2000}
            />
            {errors.notes && <small className="field-error">{errors.notes}</small>}
          </label>

          <div className="modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
