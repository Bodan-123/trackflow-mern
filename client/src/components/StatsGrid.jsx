import { Briefcase, CalendarClock, CheckCircle2, MessageSquare, TrendingUp } from 'lucide-react';

export function StatsGrid({ stats, loading }) {
  const cards = [
    {
      label: 'Total Applications',
      value: stats?.total ?? 0,
      icon: Briefcase,
      tone: 'indigo',
    },
    {
      label: 'In Interview',
      value: stats?.byStatus?.Interview ?? 0,
      icon: MessageSquare,
      tone: 'amber',
    },
    {
      label: 'Offers Received',
      value: stats?.byStatus?.Offer ?? 0,
      icon: CheckCircle2,
      tone: 'green',
    },
    {
      label: 'Response Rate',
      value: `${stats?.responseRate ?? 0}%`,
      icon: TrendingUp,
      tone: 'blue',
    },
    {
      label: 'Follow-ups (7d)',
      value: stats?.upcomingFollowUps ?? 0,
      icon: CalendarClock,
      tone: 'rose',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Application statistics">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <article className="stat-card" key={label}>
          <div className={`stat-icon stat-icon--${tone}`}>
            <Icon size={18} aria-hidden="true" />
          </div>
          <div>
            <p className="stat-label">{label}</p>
            <p className="stat-value">{loading ? '—' : value}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
