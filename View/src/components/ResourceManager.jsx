import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import api from "../services/api";
import DataTable from "./DataTable";
import Modal from "./Modal";

export default function ResourceManager({
    title,
    endpoint,
    fields,
    columns,
    singular,
    customClass = ""
}) {
    const [data, setData] = useState([]);
    const [form, setForm] = useState({});
    const [editingId, setEditingId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const emptyForm = Object.fromEntries(
        fields.map(field => [field.name, field.defaultValue ?? ""])
    );

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get(endpoint);
            const result = response.data;
            setData(Array.isArray(result) ? result : result?.data || result?.items || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to load ${title.toLowerCase()}.`
            );
        } finally {
            setLoading(false);
        }
    }, [endpoint, title]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const openAddModal = () => {
        setForm({ ...emptyForm });
        setEditingId(null);
        setError("");
        setModalOpen(true);
    };

    const openEditModal = (item) => {
        const values = {};

        fields.forEach(field => {
            values[field.name] = item[field.name] ?? "";
        });

        setForm(values);
        setEditingId(item.id);
        setError("");
        setModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        const payload = Object.fromEntries(
            Object.entries(form).map(([key, value]) => [key, value === "" ? null : value])
        );

        try {
            if (editingId) {
                await api.put(`${endpoint}/${editingId}`, payload);
            } else {
                await api.post(endpoint, payload);
            }

            setModalOpen(false);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save this record."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) {
            return;
        }

        setError("");

        try {
            await api.delete(`${endpoint}/${id}`);
            await fetchData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete this record."
            );
        }
    };

    return (
        <section className={`page-content resource-page ${customClass}`}>
            <div className="page-heading">
                <div>
                    <h1>{title}</h1>
                    <p>Manage and view your {title.toLowerCase()}.</p>
                </div>

                <button className="primary-button" onClick={openAddModal}>
                    <Plus size={17} />
                    Add {singular}
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="resource-card">
                <div className="resource-card-heading">
                    <div>
                        <span className="card-eyebrow">CLINIC DIRECTORY</span>
                        <h2>All {title}</h2>
                    </div>
                    <span className="record-count">{data.length} records</span>
                </div>

                {loading ? (
                    <p className="loading-message">Loading records...</p>
                ) : (
                    <DataTable
                        columns={columns}
                        data={data}
                        onEdit={openEditModal}
                        onDelete={handleDelete}
                    />
                )}
            </div>

            {modalOpen && (
                <Modal
                    title={editingId ? `Edit ${singular}` : `Add ${singular}`}
                    onClose={() => setModalOpen(false)}
                >
                    <form onSubmit={handleSubmit}>
                        {fields.map(field => (
                            <div className="form-group" key={field.name}>
                                <label htmlFor={field.name}>{field.label}</label>

                                {field.type === "textarea" ? (
                                    <textarea
                                        id={field.name}
                                        value={form[field.name] ?? ""}
                                        required={field.required}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                [field.name]: e.target.value
                                            })
                                        }
                                    />
                                ) : field.type === "select" ? (
                                    <select
                                        id={field.name}
                                        value={form[field.name] ?? ""}
                                        required={field.required}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                [field.name]: e.target.value
                                            })
                                        }
                                    >
                                        <option value="">Select {field.label}</option>
                                        {field.options?.map(option => (
                                            <option
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id={field.name}
                                        type={field.type || "text"}
                                        value={form[field.name] ?? ""}
                                        required={field.required}
                                        min={field.min}
                                        step={field.step}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                [field.name]: e.target.value
                                            })
                                        }
                                    />
                                )}
                            </div>
                        ))}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => setModalOpen(false)}
                            >
                                Cancel
                            </button>

                            <button type="submit" className="primary-button">
                                {editingId ? "Save Changes" : "Create Record"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </section>
    );
}
