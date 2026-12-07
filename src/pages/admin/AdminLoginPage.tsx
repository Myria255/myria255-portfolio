import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import type { AuthState } from "../../hooks/useAuth";

export function AdminLoginPage({ auth }: { auth: AuthState }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!auth.loading && auth.user && auth.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await auth.signIn(email.trim(), password);
    if (res.error) setError(res.error);
    setSubmitting(false);
  };

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <Link to="/" className="admin-back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Retour au portfolio
        </Link>

        <div className="admin-login-head">
          <span className="admin-lock-badge" aria-hidden="true">
            <Lock size={20} strokeWidth={1.8} />
          </span>
          <p className="admin-kicker">Myria255 · Espace privé</p>
          <h1>Administration</h1>
          <p className="admin-subtitle">
            Connectez-vous avec votre compte administrateur Supabase pour gérer vos projets, votre parcours et vos certificats.
          </p>
        </div>

        {!auth.configured && (
          <div className="admin-alert is-warning" role="alert">
            <ShieldAlert size={18} aria-hidden="true" />
            <div>
              <strong>Supabase non configuré</strong>
              <p>
                Ajoutez <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_ANON_KEY</code> dans votre fichier <code>.env</code> (voir <code>.env.example</code>), puis exécutez la migration SQL.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="admin-alert is-error" role="alert">
            <ShieldAlert size={18} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <label className="admin-field">
            <span>Adresse e-mail</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@exemple.com"
              disabled={!auth.configured || submitting}
            />
          </label>

          <label className="admin-field">
            <span>Mot de passe</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••••••"
              disabled={!auth.configured || submitting}
            />
          </label>

          <button
            type="submit"
            className="admin-btn admin-btn-primary admin-btn-full"
            disabled={!auth.configured || submitting}
          >
            {submitting ? "Connexion en cours…" : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
