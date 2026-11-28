import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    CalendarCheck,
    HeartPulse,
    LockKeyhole,
    Mail,
    ShieldCheck
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../../Auth.css";

export default function Login() {
    const { login, loading } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        try {
            const loggedInUser = await login(form.email, form.password);
            navigate(loggedInUser?.role === "patient" ? "/patient/dashboard" : "/", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Unable to sign in. Please check your details and try again.");
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-showcase">
                <Link className="auth-brand" to="/login" aria-label="CarePoint home">
                    <span className="auth-brand-icon"><HeartPulse size={25} /></span>
                    <span>CarePoint<small>CLINIC PORTAL</small></span>
                </Link>

                <div className="showcase-copy">
                    <span className="showcase-kicker"><span /> CARE THAT CONNECTS</span>
                    <h1>Better care starts with a <em>clearer picture.</em></h1>
                    <p>One calm, connected workspace for the people and moments that matter in healthcare.</p>

                    <div className="showcase-feature">
                        <span className="feature-icon"><CalendarCheck size={19} /></span>
                        <span><strong>Care, in sync</strong><small>Appointments and patient details, all in one place.</small></span>
                    </div>
                    <div className="showcase-feature">
                        <span className="feature-icon"><ShieldCheck size={19} /></span>
                        <span><strong>Privacy comes first</strong><small>Your clinic workspace is protected and personal.</small></span>
                    </div>
                </div>

                <p className="showcase-footer">A little more clarity. A lot more care.</p>
                <div className="showcase-orbit showcase-orbit-one" />
                <div className="showcase-orbit showcase-orbit-two" />
            </section>

            <section className="auth-panel">
                <div className="auth-panel-top">
                    <span>Welcome to your workspace</span>
                    <span className="auth-panel-switch">New here? <Link to="/register">Create account</Link></span>
                </div>

                <div className="auth-form-wrap">
                    <div className="auth-mobile-brand"><HeartPulse size={21} /> CarePoint</div>
                    <span className="auth-eyebrow">WELCOME BACK</span>
                    <h2>Sign in to CarePoint</h2>
                    <p className="auth-description">Pick up where your care team left off.</p>

                    {error && <div className="auth-error" role="alert">{error}</div>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="login-email">Email address</label>
                            <div className="auth-input-wrap">
                                <Mail size={18} aria-hidden="true" />
                                <input
                                    id="login-email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@clinic.com"
                                    value={form.email}
                                    onChange={event => setForm({ ...form, email: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <div className="auth-label-row">
                                <label htmlFor="login-password">Password</label>
                            </div>
                            <div className="auth-input-wrap">
                                <LockKeyhole size={18} aria-hidden="true" />
                                <input
                                    id="login-password"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={event => setForm({ ...form, password: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? "Signing in..." : "Sign in"}
                            {!loading && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <p className="auth-mobile-switch">New to CarePoint? <Link to="/register">Create an account</Link></p>
                    <p className="auth-security-note"><ShieldCheck size={15} /> Your information is handled securely.</p>
                </div>
                <p className="auth-copyright">© {new Date().getFullYear()} CarePoint Health Systems</p>
            </section>
        </main>
    );
}
