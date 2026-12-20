import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/apiClient";
import { AuthContext } from "../Context/authContext";
import "./auth.css";

export default function Signup() {
    const { login } = useContext(AuthContext);
    const [formData, setFormData] = useState({ username: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await apiClient.post("/auth/signup", formData);
            const response = await apiClient.post("/auth/login", {
                identifier: formData.username,
                password: formData.password
            });
            login(response.data.token, response.data.user);
        } catch (requestError) {
            setError(requestError.response?.data?.error || "Unable to create account. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-intro">
                <div className="brand-mark">✓</div>
                <h1>Turn plans into progress.</h1>
                <p>Create an account and give every task a clear place and date.</p>
            </section>
            <section className="auth-card">
                <form onSubmit={handleSubmit}>
                    <div className="auth-heading">
                        <span>Get started</span>
                        <h2>Create your account</h2>
                    </div>
                    {error && <p className="auth-error" role="alert">{error}</p>}
                    <label>Username<input name="username" value={formData.username} onChange={handleChange} autoComplete="username" required /></label>
                    <label>Email<input name="email" type="email" value={formData.email} onChange={handleChange} autoComplete="email" required /></label>
                    <label>Password<input name="password" type="password" value={formData.password} onChange={handleChange} autoComplete="new-password" minLength={6} required /></label>
                    <button className="auth-submit" type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Create account"}
                    </button>
                    <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
                </form>
            </section>
        </main>
    );
}
