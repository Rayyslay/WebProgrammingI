import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { errorMessage } from "../../services/api";
import AuthLayout from "../../components/AuthLayout";
import { Alert, Field } from "../../components/ui";

export default function Login() {
    const { login, loading } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            await login(form.email, form.password);
            navigate("/", { replace: true });
        } catch (err) {
            setError(errorMessage(err, "Sign-in failed. Check your email and password, then try again."));
        }
    };

    return (
        <AuthLayout
            variant="login"
            title="Sign in"
            description="Patients, doctors and clinic staff all sign in here."
            eyebrow="WELCOME TO CAREPOINT"
            switchText="New patient?"
            switchLink="/register"
            switchLabel="Create an account"
        >
            <Alert>{error}</Alert>
            <form className="auth-form" onSubmit={handleSubmit}>
                <Field
                    label="Email"
                    type="email"
                    id="login-email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={v => setForm({ ...form, email: v })}
                />
                <Field
                    label="Password"
                    type="password"
                    id="login-password"
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={v => setForm({ ...form, password: v })}
                />
                <button className="auth-submit" type="submit" disabled={loading}>
                    {loading ? "Signing in…" : "Sign in"}
                </button>
            </form>
        </AuthLayout>
    );
}