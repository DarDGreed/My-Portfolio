import { motion } from "motion/react";
import { FileText, Sparkles, ArrowDown } from "lucide-react";

interface HeroProps {
  onOpenResume?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Hero({ onOpenResume }: HeroProps) {
  return (
    <section className="relative min-h-[62vh] sm:min-h-[68vh] flex flex-col justify-center py-14 sm:py-24 px-5 sm:px-6 max-w-5xl mx-auto">
      {/* Animated Ambient Gradient Orbs */}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.08, 1],
          opacity: [0.45, 0.65, 0.45],
          x: [0, 14, 0],
          y: [0, -10, 0],
        }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-10 right-[4%] w-56 h-56 sm:w-80 sm:h-80 bg-gradient-to-tr from-indigo-100/70 via-slate-200/40 to-emerald-100/50 rounded-full blur-3xl -z-10"
      />
      <motion.div
        aria-hidden="true"
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.25, 0.45, 0.25],
          x: [0, -12, 0],
          y: [0, 12, 0],
        }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="pointer-events-none absolute bottom-4 left-[2%] w-44 h-44 sm:w-64 sm:h-64 bg-gradient-to-br from-emerald-100/50 via-zinc-200/30 to-indigo-100/40 rounded-full blur-3xl -z-10"
      />

      {/* Intro Content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl space-y-6 sm:space-y-8"
      >
        <motion.div
          variants={itemVariants}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200/80 bg-white/85 backdrop-blur-xs text-[11px] sm:text-xs font-mono text-zinc-600 shadow-2xs"
        >
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Available for New Projects
        </motion.div>

        <div className="space-y-3 sm:space-y-4">
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl md:text-7xl font-sans tracking-tight font-extrabold text-zinc-900 leading-[1.08]"
          >
            James Darrel
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-lg md:text-xl font-display font-medium text-zinc-500 tracking-wide uppercase flex items-center gap-2"
          >
            <Sparkles size={15} className="text-indigo-500 shrink-0" />
            Web Developer &amp; Designer
          </motion.p>
        </div>

        <motion.p
          variants={itemVariants}
          className="text-zinc-600 font-sans leading-relaxed text-[15px] sm:text-base md:text-lg max-w-2xl font-light"
        >
          I believe design is at its best when form and function exist in perfect balance. I create thoughtful, minimalist experiences that remove the unnecessary and bring focus to what truly matters. For me, good design isn’t about being noticed, it’s about making every interaction feel natural, purposeful, and effortless.
        </motion.p>

        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 pt-2"
        >
          <motion.a
            href="#featured-project"
            whileHover={{ y: -2, scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="px-5 py-3 sm:py-2.5 rounded-lg bg-zinc-900 border border-zinc-950 text-white font-sans text-sm font-medium hover:bg-zinc-800 transition-colors inline-flex items-center justify-center gap-2 shadow-xs group"
          >
            View Featured Work
            <motion.span
              className="inline-block"
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              &rarr;
            </motion.span>
          </motion.a>

          {onOpenResume && (
            <motion.button
              type="button"
              onClick={onOpenResume}
              whileHover={{ y: -2, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="px-5 py-3 sm:py-2.5 rounded-lg bg-white/85 backdrop-blur-xs border border-[#E5E5E2] text-zinc-800 font-sans text-sm font-medium hover:border-zinc-400 hover:bg-white transition-colors inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
            >
              <FileText size={15} className="text-zinc-500" />
              View Resume
            </motion.button>
          )}
        </motion.div>

        {/* Subtle Scroll Indicator */}
        <motion.div
          variants={itemVariants}
          className="pt-4 sm:pt-8 hidden sm:flex items-center gap-2 text-[11px] font-mono text-zinc-400"
        >
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="inline-flex"
          >
            <ArrowDown size={12} />
          </motion.span>
          <span>SCROLL TO EXPLORE</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
