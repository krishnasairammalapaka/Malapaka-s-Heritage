import { memo } from 'react';
import { motion } from 'framer-motion';
import Avatar from './Avatar';
import { toRoman } from '../utils/treeLayout';

/** Elegant portrait card used for every person in the tree. */
function PersonCard({ person, onSelect, highlighted, dimmed, style }) {
  const cls = ['person-card', highlighted && 'is-match', dimmed && 'is-dim'].filter(Boolean).join(' ');
  return (
    <motion.button
      type="button"
      className={cls}
      style={style}
      onClick={() => onSelect(person.id)}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      aria-label={`Open profile of ${person.fullName}, ${person.relationship}`}
    >
      <span className="person-card__gen" title={`Generation ${person.generation}`}>{toRoman(person.generation)}</span>
      <Avatar person={person} size={108} />
      <span className="person-card__name">{person.fullName}</span>
      <span className="person-card__relation">{person.relationship}</span>
    </motion.button>
  );
}

export default memo(PersonCard);
