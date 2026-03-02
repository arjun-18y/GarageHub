export const StatCard = ({ label, value }) => (
  <article className="card stat-card">
    <p className="muted stat-label">{label}</p>
    <h3 className="stat-value">{value}</h3>
  </article>
);
