import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../Components/landing/Navbar';
import Hero from '../Components/landing/Hero';
import HowItWorks from '../Components/landing/HowItWorks';
import Features from '../Components/landing/Features';
import Showcase from '../Components/landing/Showcase';
import PipelineMotion from '../Components/landing/PipelineMotion';
import FAQ from '../Components/landing/FAQ';
import CTA from '../Components/landing/CTA';
import Footer from '../Components/landing/Footer';

const LandingPage = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  useEffect(() => {
    const reveals = document.querySelectorAll('.prl-reveal, .prl-reveal-scale, .mask-reveal, .fade-in');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible', 'visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    reveals.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="prl-landing min-h-[100dvh] flex flex-col bg-[var(--stl-surface)] text-[var(--stl-ink)] font-stl-body antialiased selection:bg-[var(--stl-lime)] selection:text-[var(--stl-on-lime)]">
      <Navbar />
      <main id="top" className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
        <Showcase />
        <PipelineMotion />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;
