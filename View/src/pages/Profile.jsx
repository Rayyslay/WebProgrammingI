import { useState } from "react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PatientForm from "../components/PatientForm";
import { Alert, Card, Field, PageHeader } from "../components/ui";

// GET / PATCH /users/me: profile details plus email and password
export default function Profile() {
    const { user, reloadUser, logout } = useAuth();
    const [saved, setSaved] = useState("");

    const saveProfile = async (body) => {
        setSaved("");
        await api.patch("/users/me", body);
        await reloadUser();
        setSaved("Your details were saved.");
    };

    return (
        <div className="page-content">
            <PageHeader title="My profile" description={`Signed in as ${user.email} (${user.role})`} />
            <Alert type="success">{saved}</Alert>

            {user.role === "patient" && (
                <Card title="Personal details">
                    <PatientForm initial={user.profile} hideEmail onSubmit={saveProfile} submitLabel="Save details" />
                </Card>
            )}
            {user.role === "doctor" && <DoctorProfile profile={user.profile} onSave={saveProfile} />}
            {user.role === "staff" && <StaffProfile profile={user.profile} onSave={saveProfile} />}

            <AccountForm
                email={user.email}
                onSaved={async (passwordChanged) => {
                    if (passwordChanged) {
                        window.alert("Password changed. Please sign in again with your new password.");
                        await logout();
                        return;
                    }
                    await reloadUser();
                    setSaved("Your sign-in details were updated.");
                }}
            />
        </div>
    );
}

function useSubmit(onSave) {
    const [error, setError] = useState("");
    const submit = async (event, body) => {
        event.preventDefault();
        setError("");
        try {
            await onSave(body);
        } catch (err) {
            setError(errorMessage(err));
        }
    };
    return [error, submit];
}

function DoctorProfile({ profile, onSave }) {
    const [form, setForm] = useState({ phone: profile.phone || "", specialization: profile.specialization || "", bio: profile.bio || "" });
    const [error, submit] = useSubmit(onSave);
    return (
        <Card title={`Dr. ${profile.first_name} ${profile.last_name}`}>
            <p className="hint">Licence {profile.license_number}. Patients see your specialization and bio when booking.</p>
            <form onSubmit={e => submit(e, form)}>
                <Alert>{error}</Alert>
                <div className="form-grid">
                    <Field label="Specialization" value={form.specialization} onChange={v => setForm({ ...form, specialization: v })} />
                    <Field label="Phone" value={form.phone} onChange={v => setForm({ ...form, phone: v })} />
                </div>
                <Field label="Bio" type="textarea" value={form.bio} onChange={v => setForm({ ...form, bio: v })} />
                <div className="modal-actions"><button className="primary-button" type="submit">Save profile</button></div>
            </form>
        </Card>
    );
}

function StaffProfile({ profile, onSave }) {
    const [phone, setPhone] = useState(profile.phone || "");
    const [error, submit] = useSubmit(onSave);
    return (
        <Card title={`${profile.first_name} ${profile.last_name}`}>
            <p className="hint">Position: {profile.position || "-"}. Ask an admin to change your name or position.</p>
            <form onSubmit={e => submit(e, { phone })}>
                <Alert>{error}</Alert>
                <Field label="Phone" value={phone} onChange={setPhone} />
                <div className="modal-actions"><button className="primary-button" type="submit">Save</button></div>
            </form>
        </Card>
    );
}

function AccountForm({ email, onSaved }) {
    const [form, setForm] = useState({ email, password: "", confirm: "", current_password: "" });
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (form.password && form.password !== form.confirm) {
            setError("The new passwords do not match.");
            return;
        }
        const body = { current_password: form.current_password };
        if (form.email !== email) body.email = form.email;
        if (form.password) body.password = form.password;
        if (!body.email && !body.password) {
            setError("Change your email or enter a new password first.");
            return;
        }
        try {
            await api.patch("/users/me", body);
            setForm({ ...form, password: "", confirm: "", current_password: "" });
            await onSaved(Boolean(body.password));
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Card title="Sign-in details">
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>
                <div className="form-grid">
                    <Field label="Email" type="email" required value={form.email} onChange={v => set("email", v)} />
                    <Field label="Current password" type="password" required value={form.current_password} onChange={v => set("current_password", v)} />
                    <Field label="New password" type="password" minLength={8} placeholder="Leave empty to keep" value={form.password} onChange={v => set("password", v)} />
                    <Field label="Confirm new password" type="password" value={form.confirm} onChange={v => set("confirm", v)} />
                </div>
                <p className="hint">Changing your password signs you out everywhere, including here.</p>
                <div className="modal-actions"><button className="primary-button" type="submit">Update sign-in details</button></div>
            </form>
        </Card>
    );
}
