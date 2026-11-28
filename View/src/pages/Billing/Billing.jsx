import ResourceManager from "../../components/ResourceManager";
import "./Billing.css";

export default function Billing() {
    return (
        <ResourceManager
            title="Billing"
            singular="Invoice"
            endpoint="/invoices"
            customClass="billing-page"
            fields={[
                { name: "invoice_number", label: "Invoice Number", required: true },
                { name: "patient_id", label: "Patient ID", type: "number", required: true },
                { name: "appointment_id", label: "Appointment ID", type: "number" },
                { name: "amount", label: "Amount", type: "number", required: true, min: 0, step: "0.01" },
                { name: "due_at", label: "Due Date", type: "date" },
                {
                    name: "status",
                    label: "Payment Status",
                    type: "select",
                    required: true,
                    defaultValue: "unpaid",
                    options: [
                        { value: "unpaid", label: "Unpaid" },
                        { value: "partially_paid", label: "Partially Paid" },
                        { value: "paid", label: "Paid" },
                        { value: "void", label: "Void" }
                    ]
                }
            ]}
            columns={[
                { key: "id", label: "Invoice ID" },
                { key: "patient_id", label: "Patient ID" },
                { key: "amount", label: "Amount" },
                { key: "issued_at", label: "Issue Date" },
                { key: "due_at", label: "Due Date" },
                { key: "status", label: "Status" }
            ]}
        />
    );
}
