import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../services/api";
import AuthLayout from "../components/AuthLayout";
import { Alert, Field } from "../components/ui";

const EMPTY = { first_name: "", last_name: "", date_of_birth: "", phone: "", email: "", password: "", confirmPassword: "" };

export default function Register() {
    const { register, loading } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState(EMPTY);
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (form.password.length < 8) {
            setError("Use at least 8 characters for your password.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError("The two passwords are different. Type the same password in both boxes.");
            return;
        }
        try {
            await register({
                email: form.email.trim(),
                password: form.password,
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                date_of_birth: form.date_of_birth || undefined,
                phone: form.phone.trim() || undefined
            });
            navigate("/", { replace: true });
        } catch (err) {
            setError(errorMessage(err, "Your account was not created. Check the details and try again."));
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            description="For patients. Doctors and staff get their accounts from the clinic."
            switchText="Already registered?"
            switchLink="/login"
            switchLabel="Sign in"
        >
            <Alert>{error}</Alert>
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-row">
                    <Field label="First name" autoComplete="given-name" required value={form.first_name} onChange={v => set("first_name", v)} />
                    <Field label="Last name" autoComplete="family-name" required value={form.last_name} onChange={v => set("last_name", v)} />
                </div>
                <div className="form-row">
                    <Field label="Date of birth" type="date" autoComplete="bday" value={form.date_of_birth} onChange={v => set("date_of_birth", v)} />
                    <Field label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={v => set("phone", v)} />
                </div>
                <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={v => set("email", v)} />
                <Field
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    hint="At least 8 characters."
                    value={form.password}
                    onChange={v => set("password", v)}
                />
                <Field label="Repeat password" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={v => set("confirmPassword", v)} />
                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? "Creating account…" : "Create account"}
                </button>
            </form>
        </AuthLayout>
    );
}
