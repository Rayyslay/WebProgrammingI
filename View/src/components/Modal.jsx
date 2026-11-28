import { X } from "lucide-react";

export default function Modal({ title, children, onClose }) {
    return (
        <div className="modal-overlay" onMouseDown={onClose}>
            <div
                className="modal-content"
                onMouseDown={e => e.stopPropagation()}
            >
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button type="button" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}