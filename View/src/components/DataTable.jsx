import { Pencil, Trash2 } from "lucide-react";

export default function DataTable({
    columns,
    data,
    onEdit,
    onDelete
}) {
    return (
        <div className="table-wrapper">
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map(column => (
                            <th key={column.key}>{column.label}</th>
                        ))}
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length + 1} className="empty-table">
                                No records found.
                            </td>
                        </tr>
                    ) : (
                        data.map(item => (
                            <tr key={item.id}>
                                {columns.map(column => (
                                    <td key={column.key}>
                                        {item[column.key] ?? "-"}
                                    </td>
                                ))}

                                <td>
                                    <div className="table-actions">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(item)}
                                            aria-label="Edit"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onDelete(item.id)}
                                            aria-label="Delete"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}