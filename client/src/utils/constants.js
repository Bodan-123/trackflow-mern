export const STATUS_OPTIONS = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];
export const WORK_MODE_OPTIONS = ['Remote', 'Hybrid', 'Onsite'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest added' },
  { value: 'oldest', label: 'Oldest added' },
  { value: 'company_asc', label: 'Company (A–Z)' },
  { value: 'company_desc', label: 'Company (Z–A)' },
  { value: 'followup_asc', label: 'Follow-up date' },
];

export const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  priority: 'Medium',
  workMode: 'Remote',
  location: '',
  salary: '',
  jobUrl: '',
  appliedDate: new Date().toISOString().slice(0, 10),
  followUpDate: '',
  notes: '',
};

export function formatDate(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function getFollowUpMeta(dateValue, status) {
  if (!dateValue || status === 'Rejected' || status === 'Offer') return null;
  const target = new Date(dateValue);
  if (Number.isNaN(target.getTime())) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(target);
  due.setHours(0, 0, 0, 0);

  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `Overdue (${Math.abs(diffDays)}d)`, tone: 'danger' };
  if (diffDays === 0) return { label: 'Follow up today', tone: 'warning' };
  if (diffDays <= 7) return { label: `Follow up in ${diffDays}d`, tone: 'info' };
  return { label: `Follow up ${formatDate(dateValue)}`, tone: 'neutral' };
}
