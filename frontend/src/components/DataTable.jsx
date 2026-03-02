export const DataTable = ({ columns, rows, empty = "No records found" }) => {
  if (!rows.length) {
    return (
      <div className="card empty-state">
        <p className="muted">{empty}</p>
      </div>
    );
  }

  return (
    <div className="table-wrap card">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row._id || index}>
              {columns.map((column) => (
                <td key={`${column.key}-${row._id || index}`}>
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
