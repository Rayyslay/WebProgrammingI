// columns: [{ key, label, render?: (row) => node }]
// actions: optional (row) => node, shown in a last "Actions" column
// onRowClick makes rows focusable and opens them with Enter / Space; rowLabel(row) names the row for screen readers
export default function DataTable({ columns, data, rowKey, actions, onRowClick, rowLabel, caption, emptyText = "No records found." }) {
    const colSpan = columns.length + (actions ? 1 : 0);

    return (
        <div className="table-wrapper">
            <table className="data-table">
                {caption && <caption className="visually-hidden">{caption}</caption>}
                <thead>
                    <tr>
                        {columns.map(column => <th key={column.key} scope="col">{column.label}</th>)}
                        {actions && <th scope="col">Actions</th>}
                    </tr>
                </thead>

                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={colSpan} className="empty-table">{emptyText}</td>
                        </tr>
                    ) : (
                        data.map(row => (
                            <tr
                                key={row[rowKey]}
                                className={onRowClick ? "clickable-row" : undefined}
                                onClick={onRowClick ? () => onRowClick(row) : undefined}
                                tabIndex={onRowClick ? 0 : undefined}
                                aria-label={onRowClick && rowLabel ? rowLabel(row) : undefined}
                                onKeyDown={onRowClick ? event => {
                                    if (event.target !== event.currentTarget) return;
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        onRowClick(row);
                                    }
                                } : undefined}
                            >
                                {columns.map(column => (
                                    <td key={column.key}>
                                        {column.render ? column.render(row) : (row[column.key] ?? "-")}
                                    </td>
                                ))}
                                {actions && (
                                    <td onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
                                        <div className="row-actions">{actions(row)}</div>
                                    </td>
                                )}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
