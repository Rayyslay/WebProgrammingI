import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    HeartPulse,
    LockKeyhole,
    Mail,
    ShieldCheck,
    UserRound
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "../Auth.css";

export default function Register() {
    const { register, loading } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ full_name: "", email: "", password: "", confirmPassword: "" });
    const [error, setError] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (form.password.length < 8) {
            setError("Choose a password with at least 8 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setError("Your passwords do not match.");
            return;
        }

        try {
            await register(form.full_name.trim(), form.email.trim(), form.password);
            navigate("/patient/dashboard", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Unable to create your account. Please try again.");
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
                    <span className="showcase-kicker"><span /> YOUR CARE, YOUR SPACE</span>
                    <h1>A healthier experience begins with <em>being connected.</em></h1>
                    <p>Create your CarePoint account to keep your appointments and care information close at hand.</p>

                    <div className="showcase-feature">
                        <span className="feature-icon"><UserRound size={19} /></span>
                        <span><strong>Made for you</strong><small>Your personal details stay connected to your care.</small></span>
                    </div>
                    <div className="showcase-feature">
                        <span className="feature-icon"><ShieldCheck size={19} /></span>
                        <span><strong>Private by design</strong><small>Only the information needed to support your care.</small></span>
                    </div>
                </div>

                <p className="showcase-footer">A little more clarity. A lot more care.</p>
                <div className="showcase-orbit showcase-orbit-one" />
                <div className="showcase-orbit showcase-orbit-two" />
            </section>

            <section className="auth-panel">
                <div className="auth-panel-top">
                    <span>Start your CarePoint journey</span>
                    <span className="auth-panel-switch">Already registered? <Link to="/login">Sign in</Link></span>
                </div>

                <div className="auth-form-wrap register-form-wrap">
                    <div className="auth-mobile-brand"><HeartPulse size={21} /> CarePoint</div>
                    <span className="auth-eyebrow">GET STARTED</span>
                    <h2>Create your account</h2>
                    <p className="auth-description">It only takes a moment to get set up.</p>

                    {error && <div className="auth-error" role="alert">{error}</div>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-field">
                            <label htmlFor="register-name">Full name</label>
                            <div className="auth-input-wrap">
                                <UserRound size={18} aria-hidden="true" />
                                <input
                                    id="register-name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Your full name"
                                    value={form.full_name}
                                    onChange={event => setForm({ ...form, full_name: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-email">Email address</label>
                            <div className="auth-input-wrap">
                                <Mail size={18} aria-hidden="true" />
                                <input
                                    id="register-email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={event => setForm({ ...form, email: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-password">Password</label>
                            <div className="auth-input-wrap">
                                <LockKeyhole size={18} aria-hidden="true" />
                                <input
                                    id="register-password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="At least 8 characters"
                                    minLength={8}
                                    value={form.password}
                                    onChange={event => setForm({ ...form, password: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-confirm-password">Confirm password</label>
                            <div className="auth-input-wrap">
                                <LockKeyhole size={18} aria-hidden="true" />
                                <input
                                    id="register-confirm-password"
                                    type="password"
                                    autoComplete="new-password"
                                    placeholder="Enter your password again"
                                    minLength={8}
                                    value={form.confirmPassword}
                                    onChange={event => setForm({ ...form, confirmPassword: event.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? "Creating account..." : "Create account"}
                            {!loading && <ArrowRight size={17} />}
                        </button>
                    </form>

                    <p className="auth-mobile-switch">Already have an account? <Link to="/login">Sign in</Link></p>
                    <p className="auth-security-note"><ShieldCheck size={15} /> Your information is handled securely.</p>
                </div>
                <p className="auth-copyright">© {new Date().getFullYear()} CarePoint Health Systems</p>
            </section>
        </main>
    );
}
