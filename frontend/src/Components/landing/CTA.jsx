import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const CTA = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  return (
    <section
      id="cta"
      className="scroll-mt-16 min-h-[calc(100dvh-9rem)] border-t border-[var(--stl-outline-variant)] max-w-[1200px] mx-auto px-6 py-20 md:py-28 text-center flex flex-col items-center justify-center gap-4 w-full"
    >
      <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] text-balance mask-reveal">
        <span className="mask-line">
          <span className="mask-text">Review pull requests with PRLens.</span>
        </span>
      </h2>

      <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] max-w-[46ch] text-pretty prl-reveal prl-delay-1">
        Paste any public GitHub link to receive an immediate architectural summary and risk breakdown.
      </p>

      <div className="flex flex-wrap justify-center items-center gap-4 pt-2 prl-reveal prl-delay-2">
        <button
          type="button"
          onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[14px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
        >
          <span>Analyze PR</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
        </button>

        <Link
          to="/docs"
          className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] text-[14px] font-semibold hover:bg-[var(--stl-surface-low)] transition-colors duration-150 no-underline"
        >
          <span>Read documentation</span>
        </Link>
      </div>
    </section>
  );
};

export default CTA;
