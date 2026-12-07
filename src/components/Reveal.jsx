import { motion } from 'framer-motion';

/** Scroll-reveal wrapper: fades and lifts its children the first time they enter the viewport. */
export default function Reveal({ children, delay = 0, y = 28, as = 'div', className = '' }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
