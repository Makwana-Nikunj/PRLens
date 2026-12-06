import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import ThemeToggle from '../ui/ThemeToggle';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleDashboard = () => {
    setMenuOpen(false);
    navigate('/dashboard');
  };

  const linkClass =
    'text-[14px] font-semibold text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-colors duration-150 no-underline whitespace-nowrap';

  return (
    <header className="sticky top-0 z-30 bg-[var(--stl-surface)]/95 backdrop-blur-sm border-b border-[var(--stl-outline-variant)]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stl-ink)] rounded no-underline"
        >
          <span className="font-stl-display text-[28px] leading-none font-extrabold tracking-[-0.03em] text-[var(--stl-ink)]">
            prlens.
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          <a href="#faq" className={linkClass}>FAQ</a>
          <Link to="/docs" className={linkClass}>Docs</Link>
          <ThemeToggle />
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleDashboard}
              className="inline-flex items-center justify-center px-4 py-2 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] text-[14px] font-semibold transition-colors duration-150 hover:bg-[var(--stl-surface-low)] cursor-pointer"
            >
              Dashboard
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] text-[14px] font-semibold transition-colors duration-150 hover:bg-[var(--stl-surface-low)] no-underline whitespace-nowrap"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-4 py-2 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[14px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 no-underline whitespace-nowrap"
              >
                Sign up
              </Link>
            </div>
          )}
        </nav>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="flex items-center justify-center w-10 h-10 rounded-[8px] text-[var(--stl-ink)] hover:bg-[var(--stl-surface-low)]"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--stl-surface-lowest)] p-6 flex flex-col gap-4 z-50 border-b border-[var(--stl-outline-variant)] shadow-lg prl-tab-fade">
          <a href="#faq" className={linkClass} onClick={() => setMenuOpen(false)}>FAQ</a>
          <Link to="/docs" className={linkClass} onClick={() => setMenuOpen(false)}>Docs</Link>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleDashboard}
              className="py-2.5 px-4 rounded-[8px] text-[14px] font-semibold text-[var(--stl-ink)] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] cursor-pointer text-center"
            >
              Dashboard
            </button>
          ) : (
            <div className="flex flex-col gap-2.5 pt-1">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="py-2.5 px-4 rounded-[8px] text-[14px] font-semibold text-[var(--stl-ink)] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] no-underline text-center"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="py-2.5 px-4 rounded-[8px] text-[14px] font-semibold bg-[var(--stl-lime)] text-[var(--stl-on-lime)] no-underline text-center"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
