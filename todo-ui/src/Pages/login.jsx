import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import { AuthContext } from "../Context/authContext";
import "./auth.css";

export default function Login() {
    const { login } = useContext(AuthContext);
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const response = await apiClient.post("/auth/login", { identifier, password });
            login(response.data.token, response.data.user);
        } catch (requestError) {
            setError(requestError.response?.data?.error || "Unable to sign in. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-intro">
                <div className="brand-mark">✓</div>
                <h1>Make today count.</h1>
                <p>Organize your tasks, set deadlines, and keep momentum in one calm workspace.</p>
                <div className="auth-preview" aria-hidden="true">
                    <span className="preview-dot" />
                    <div><strong>My tasks</strong><small>Today, 6 tasks</small></div>
                    <i />
                </div>
            </section>
            <section className="auth-card">
                <form onSubmit={handleSubmit}>
                    <div className="auth-heading">
                        <span>Welcome back</span>
                        <h2>Sign in to your account</h2>
                    </div>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <label>
                        Username or email
                        <input value={identifier} onChange={(event) => setIdentifier(event.target.value)} autoComplete="username" required />
                    </label>
                    <label>
                        Password
                        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
                    </label>
                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                    <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
                </form>
            </section>
        </main>
    );
}
