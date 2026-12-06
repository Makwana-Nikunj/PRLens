import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();

  const linkClass =
    'text-[13px] font-normal text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-colors no-underline';

  return (
    <footer className="border-t border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] w-full">
      <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-stl-display text-[15px] font-semibold text-[var(--stl-ink)]">
            prlens.
          </span>
          <span className="text-[13px] text-[var(--stl-ink-variant)]">
            AI pull request review for GitHub.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <a href="#how-it-works" className={linkClass}>How it works</a>
          <a href="#capabilities" className={linkClass}>Capabilities</a>
          <a href="#live-demo" className={linkClass}>Live Demo</a>
          <a href="#faq" className={linkClass}>FAQ</a>
          <Link to="/docs" className={linkClass}>Docs</Link>
          <Link to="/privacy" className={linkClass}>Privacy</Link>
        </div>

        <span className="text-[13px] text-[var(--stl-ink-variant)]">
          &copy; {year} PRLens. All rights reserved.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
