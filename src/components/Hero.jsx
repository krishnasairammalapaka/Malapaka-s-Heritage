import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { scrollToId } from '../utils/scroll';

const EASE = [0.22, 1, 0.36, 1];

// Deterministic "gold dust" particles (no randomness -> stable renders).
const DUST = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  size: 2 + (i % 3),
  duration: 14 + (i % 7) * 3,
  delay: -((i * 1.7) % 14),
}));

const word = {
  hidden: { opacity: 0, y: 40, filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease: EASE } },
};

export default function Hero({ stats }) {
  return (
    <section className="hero" id="top">
      <div className="hero__bg" aria-hidden="true">
        <motion.div className="hero__glow hero__glow--a" animate={{ x: [0, 60, -30, 0], y: [0, -40, 30, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="hero__glow hero__glow--b" animate={{ x: [0, -50, 40, 0], y: [0, 30, -30, 0] }} transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }} />
        {/* faint abstract tree: trunk, bus and drops */}
        <svg className="hero__lines" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice">
          {['M500 0 V210', 'M170 210 H830', 'M170 210 V330 M500 210 V330 M830 210 V330', 'M60 400 V470 M280 400 V470 M170 330 V400 M60 400 H280', 'M720 400 V470 M940 400 V470 M830 330 V400 M720 400 H940'].map((d, i) => (
            <motion.path key={d} d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.4, delay: 0.8 + i * 0.35, ease: 'easeInOut' }} />
          ))}
        </svg>
        {DUST.map((p, i) => (
          <span key={i} className="dust" style={{ left: p.left, width: p.size, height: p.size, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s` }} />
        ))}
        <div className="hero__vignette" />
      </div>

      <div className="hero__content">
        <motion.p className="eyebrow" initial={{ opacity: 0, letterSpacing: '0.1em' }} animate={{ opacity: 1, letterSpacing: '0.4em' }} transition={{ duration: 1.6, ease: EASE }}>
          The Malapaka Family Heritage
        </motion.p>

        <motion.h1 className="hero__title" initial="hidden" animate="show" transition={{ staggerChildren: 0.18, delayChildren: 0.35 }}>
          <motion.span className="hero__line" variants={word}>One Family.</motion.span>{' '}
          <motion.span className="hero__line hero__line--gold" variants={word}>Countless Stories.</motion.span>
        </motion.h1>

        <motion.p className="hero__text" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.1, ease: EASE }}>
          Every name carries a memory. Every branch has a story. Explore the people, connections and moments that make the MALAPAKA family.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 1.4, ease: EASE }}>
          <motion.button type="button" className="btn-gold" onClick={() => scrollToId('tree')} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
            Explore Family Tree <ChevronDown size={18} />
          </motion.button>
        </motion.div>

        <motion.ul className="hero__stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 1.8 }}>
          {stats.map((s) => (
            <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>
          ))}
        </motion.ul>
      </div>

      <motion.button type="button" className="hero__scroll" onClick={() => scrollToId('tree')} aria-label="Scroll to the family tree" animate={{ y: [0, 8, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
        <ChevronDown size={22} />
      </motion.button>
    </section>
  );
}
