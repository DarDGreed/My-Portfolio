/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Github, Linkedin, Mail, FileText, ArrowUp, Menu, X, Box } from "lucide-react";

import Hero from "./components/Hero";
import FeaturedProject from "./components/FeaturedProject";
import Skills from "./components/Skills";
import ResumeModal from "./components/ResumeModal";
import AmbientCanvas from "./components/three/AmbientCanvas";

export default function App() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ambient3D, setAmbient3D] = useState(true);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  // Smooth scroll back to top handler
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#F9F9F8] dot-grid selection:bg-zinc-200 selection:text-[#121212]">
      {/* Global Interactive Three.js Ambient 3D Field */}
      <AmbientCanvas enabled={ambient3D} />

      {/* Top Header / Navigation Utility Bar */}
      <header className="sticky top-0 z-40 bg-[rgba(249,249,248,0.85)] backdrop-blur-md border-b border-[#E5E5E2]">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full border border-[#E5E5E2] flex items-center justify-center bg-white shadow-xs transition group-hover:bg-[#121212] group-hover:text-white">
              <span className="text-xs font-bold font-sans">JD</span>
            </div>
            <span className="font-display font-semibold text-zinc-900 tracking-tight text-sm group-hover:text-zinc-700 transition">
              James Darrel
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-mono text-zinc-500">
            <a href="#featured-project" className="hover:text-zinc-900 transition">FEATURED</a>
            <a href="#skills" className="hover:text-zinc-900 transition">SKILLS</a>
            <button
              type="button"
              onClick={() => setAmbient3D((prev) => !prev)}
              className={`px-3 py-1.5 rounded-full border text-[11px] font-mono transition cursor-pointer flex items-center gap-1.5 ${
                ambient3D
                  ? "border-indigo-200 bg-indigo-50/80 text-indigo-700 hover:border-indigo-300"
                  : "border-[#E5E5E2] bg-white text-zinc-500 hover:border-zinc-400"
              }`}
              title="Toggle ambient 3D background"
            >
              <Box size={11} />
              3D {ambient3D ? "ON" : "OFF"}
            </button>
            <button
              onClick={() => setIsResumeOpen(true)}
              className="px-4 py-1.5 rounded-full border border-[#E5E5E2] bg-white hover:border-[#121212] hover:text-[#121212] text-xs font-medium text-zinc-600 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
            >
              <FileText size={12} />
              Resume
            </button>
          </nav>

          {/* Mobile Menu Actions */}
          <div className="flex items-center gap-2.5 md:hidden">
            <button
              onClick={() => setIsResumeOpen(true)}
              className="px-3 py-1.5 rounded-full border border-[#E5E5E2] bg-white text-zinc-700 font-sans text-[11px] font-medium flex items-center gap-1.5 shadow-2xs active:scale-95 transition"
            >
              <FileText size={11} />
              Resume
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-700 transition active:scale-95"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="md:hidden border-b border-[#E5E5E2] bg-white/95 backdrop-blur-md overflow-hidden"
            >
              <div className="px-5 py-4 flex flex-col gap-2 text-xs font-mono text-zinc-700">
                <a
                  href="#featured-project"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-2 rounded-lg hover:bg-zinc-50 hover:text-[#121212] transition"
                >
                  FEATURED WORK
                </a>
                <a
                  href="#skills"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-2 rounded-lg hover:bg-zinc-50 hover:text-[#121212] transition"
                >
                  SKILLS INVENTORY
                </a>
                <div className="pt-2 mt-1 border-t border-zinc-100 flex items-center justify-between px-2">
                  <span className="text-[11px] text-zinc-500">AMBIENT 3D BACKGROUND</span>
                  <button
                    type="button"
                    onClick={() => setAmbient3D((prev) => !prev)}
                    className={`px-3 py-1 rounded-full border text-[11px] font-mono transition flex items-center gap-1.5 ${
                      ambient3D
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                        : "border-[#E5E5E2] bg-white text-zinc-500"
                    }`}
                  >
                    <Box size={11} />
                    {ambient3D ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Smooth Scroll Progress Bar */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full bg-gradient-to-r from-zinc-900 via-indigo-500 to-emerald-500 origin-left"
        />
      </header>

      {/* Main Sections Body */}
      <main className="relative z-10 pb-20">
        
        {/* HERO SECTION */}
        <Hero onOpenResume={() => setIsResumeOpen(true)} />

        {/* FEATURED PROJECT SECTION */}
        <FeaturedProject />

        {/* SKILLS INVENTORY SECTION */}
        <Skills />

      </main>

      {/* FOOTER SECTION: Ample spacing, clean alignment */}
      <motion.footer
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 border-t border-[#E5E5E2] bg-[#F9F9F8]/90 backdrop-blur-xs py-14 sm:py-16 px-5 sm:px-6"
      >
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          
          {/* Metadata credit */}
          <div className="space-y-2 text-center md:text-left">
            <h4 className="font-display font-semibold text-sm text-zinc-950">James Darrel G. Umpad</h4>
            <p className="text-zinc-500 text-xs font-light max-w-sm leading-relaxed">
              Web Developer &amp; Technical Recruiter. Bachelor of Science in Information Technology graduate, certified in Google AI, Programming (Java) NC III, and Computer Systems Servicing (NCII CSS).
            </p>
            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider select-none pt-1">
              &copy; 2026 JAMES DARREL G. UMPAD. ALL RIGHTS RESERVED.
            </p>
          </div>

          {/* Socials & Resume CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Social Icons */}
            <div className="flex gap-4 items-center">
              <a
                href="https://github.com/DarDGreed"
                target="_blank"
                rel="referrer noopener"
                className="p-2.5 rounded-full border border-[#E5E5E2] bg-white hover:border-zinc-400 hover:text-zinc-900 text-zinc-500 transition shadow-2xs"
                title="GitHub"
              >
                <Github size={16} />
              </a>
              <a
                href="https://www.linkedin.com/in/darrel-umpad-040276288"
                target="_blank"
                rel="referrer noopener"
                className="p-2.5 rounded-full border border-[#E5E5E2] bg-white hover:border-zinc-400 hover:text-zinc-900 text-zinc-500 transition shadow-2xs"
                title="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
              <a
                href="mailto:jamesdarrelumpad@gmail.com"
                className="p-2.5 rounded-full border border-[#E5E5E2] bg-white hover:border-zinc-400 hover:text-zinc-900 text-zinc-500 transition shadow-2xs"
                title="Email"
              >
                <Mail size={16} />
              </a>
            </div>

            {/* Print/Download CTA */}
            <button
              onClick={() => setIsResumeOpen(true)}
              className="px-5 py-2.5 bg-[#121212] text-white text-xs font-medium rounded-full shadow-lg shadow-gray-200 hover:bg-black transition-all cursor-pointer font-sans inline-flex items-center gap-2"
            >
              <FileText size={15} />
              Download Resume
            </button>
          </div>

        </div>

        {/* Back to top micro utility */}
        <div className="max-w-5xl mx-auto mt-12 pt-8 border-t border-[#E5E5E2] flex justify-between items-center text-[10px] font-mono text-zinc-400">
          <button
            onClick={scrollToTop}
            className="group flex items-center gap-1 hover:text-[#121212] transition uppercase cursor-pointer"
          >
            SCROLL TO TOP
            <ArrowUp size={10} className="group-hover:-translate-y-0.5 transition duration-150" />
          </button>
        </div>
      </motion.footer>

      {/* PORTAL/OVERLAY MODAL FOR RESUME METRICS */}
      <AnimatePresence>
        {isResumeOpen && (
          <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
        )}
      </AnimatePresence>

    </div>
  );
}
