import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Accessible dialog: focuses the first field, traps Tab inside, closes on Escape,
// and returns focus to whatever opened it.
export default function Modal({ title, children, onClose }) {
    const dialogRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const opener = document.activeElement;
        const dialog = dialogRef.current;
        const first = dialog.querySelector("input, select, textarea") || dialog.querySelector(FOCUSABLE);
        first?.focus();

        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                event.stopPropagation();
                onClose();
                return;
            }
            if (event.key !== "Tab") return;
            const items = [...dialog.querySelectorAll(FOCUSABLE)];
            if (items.length === 0) return;
            const firstItem = items[0];
            const lastItem = items[items.length - 1];
            if (event.shiftKey && document.activeElement === firstItem) {
                event.preventDefault();
                lastItem.focus();
            } else if (!event.shiftKey && document.activeElement === lastItem) {
                event.preventDefault();
                firstItem.focus();
            }
        };

        dialog.addEventListener("keydown", onKeyDown);
        return () => {
            dialog.removeEventListener("keydown", onKeyDown);
            opener?.focus?.();
        };
        // Run once per open; onClose identity changes on every parent render
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="modal-overlay" onMouseDown={onClose}>
            <div
                ref={dialogRef}
                className="modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onMouseDown={event => event.stopPropagation()}
            >
                <div className="modal-header">
                    <h2 id={titleId}>{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Close dialog">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}
