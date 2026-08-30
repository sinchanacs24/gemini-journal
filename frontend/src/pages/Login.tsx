import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { backgrounds, marks } from '../assets';

export function Login() {
  const { user, loading, signIn, error, configured } = useAuth();
  const location = useLocation() as { state?: { from?: string } };

  if (!loading && user) return <Navigate to={location.state?.from ?? '/'} replace />;

  return (
    <main className="auth">
      <section className="auth__art">
        <picture>
          <source
            media="(max-width: 900px)" type="image/webp"
            srcSet={backgrounds.loginWide.srcSet} sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet={backgrounds.loginTall.srcSet} sizes="(max-width: 900px) 100vw, 52vw"
          />
          <img src={backgrounds.loginTall.src} alt={backgrounds.loginTall.alt} fetchPriority="high" />
        </picture>

        <div className="auth__brand">
          <img src={marks.aiMark} alt="" width={30} height={30} />
          Gemini Journal
        </div>

        <div className="auth__copy">
          <h2>Your private space to think, reflect &amp; grow with Gemini.</h2>
          <p>Write freely. Gemini reads back what you keep circling, and what is changing.</p>
        </div>
      </section>

      <section className="auth__form-side">
        <div className="auth__form">
          <h1>Welcome back</h1>
          <p className="lede">Sign in to pick up where you left off.</p>

          {!configured && (
            <p className="error-note" role="alert">
              Firebase is not configured yet. Copy <code>.env.example</code> to <code>.env</code> and
              fill in your project values, then restart the dev server.
            </p>
          )}
          {error && <p className="error-note" role="alert">{error}</p>}

          <button
            type="button" className="btn btn--google btn--full"
            onClick={() => void signIn()} disabled={loading || !configured}
          >
            <GoogleGlyph /> Continue with Google
          </button>

          <p className="auth__note">
            <img src={marks.privacyShield} alt="" width={30} height={23} loading="lazy" />
            <span>
              <b>Private &amp; secure.</b> Entries are stored under your account and readable only
              by you. Nothing you write is used to train a model.
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}

/** Google's own mark, drawn from their brand geometry for the sign-in button. */
function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#4285F4" d="M45 24c0-1.6-.1-2.7-.4-4H24v7.5h12c-.2 2-1.5 5-4.4 7l6.7 5.2C42.2 36 45 30.6 45 24z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-6.9-5.4c-1.9 1.3-4.4 2.2-7.6 2.2-5.8 0-10.7-3.9-12.5-9.2l-7.1 5.5C8 41 15.4 46 24 46z" />
      <path fill="#FBBC05" d="M11.5 28.3c-.5-1.4-.7-2.8-.7-4.3s.3-3 .7-4.3l-7.1-5.5C2.9 17.1 2 20.4 2 24s.9 6.9 2.4 9.8z" />
      <path fill="#EA4335" d="M24 10.6c3.3 0 6.1 1.1 8.4 3.3l6.1-6.1C34.9 4.3 29.9 2 24 2 15.4 2 8 7 4.4 14.2l7.1 5.5C13.3 14.4 18.2 10.6 24 10.6z" />
    </svg>
  );
}
