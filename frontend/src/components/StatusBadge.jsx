const normalize = (value = "") => value.toString().toLowerCase();
const formatLabel = (value = "") => value.toString().replaceAll("_", " ");

export const StatusBadge = ({ value }) => {
  const status = normalize(value);
  return <span className={`status-badge ${status}`}>{formatLabel(value)}</span>;
};
