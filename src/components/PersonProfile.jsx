import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Heart, Image as ImageIcon, Users, GitBranch } from 'lucide-react';
import Avatar from './Avatar';
import { getChildren, getParents, toRoman } from '../utils/treeLayout';

/**
 * Animated profile modal. Structure is ready for real data: photo, gallery[], bio, birthYear.
 * `onNavigate` lets visitors hop to a parent, spouse or child without closing the dialog.
 */
export default function PersonProfile({ person, people, byId, onClose, onNavigate }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!person) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [person, onClose]);

  return (
    <AnimatePresence>
      {person && <Dialog key="profile" {...{ person, people, byId, onClose, onNavigate, closeRef }} />}
    </AnimatePresence>
  );
}

function Dialog({ person, people, byId, onClose, onNavigate, closeRef }) {
  const parents = getParents(person, byId);
  const spouse = person.spouseId ? byId.get(person.spouseId) : null;
  const children = getChildren(person, people);
  const gallery = person.gallery?.length ? person.gallery : [null, null, null];

  const Link = ({ p }) => (
    <button type="button" className="profile__link" onClick={() => onNavigate(p.id)}>{p.fullName}</button>
  );
  const List = ({ items }) => items.map((p, i) => (
    <span key={p.id}>{i > 0 && ', '}<Link p={p} /></span>
  ));

  return (
    <motion.div
      className="profile-backdrop"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="profile"
        role="dialog" aria-modal="true" aria-labelledby="profile-title"
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <button ref={closeRef} type="button" className="profile__close" onClick={onClose} aria-label="Close profile">
          <X size={20} />
        </button>

        <div className="profile__portrait">
          <motion.div key={person.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
            <Avatar person={person} size={190} className="avatar--xl" />
          </motion.div>
          <span className="profile__gen-badge">Generation {toRoman(person.generation)}</span>
        </div>

        <div className="profile__body">
          <p className="eyebrow">{person.relationship}</p>
          <h2 id="profile-title" className="profile__name">{person.fullName}</h2>
          <p className="profile__bio">{person.bio}</p>

          <dl className="profile__facts">
            <div><dt><GitBranch size={14} /> Family branch</dt><dd>{person.branch}</dd></div>
            <div><dt>Generation</dt><dd>{person.generation} &middot; {toRoman(person.generation)}</dd></div>
            <div><dt>Relationship</dt><dd>{parents.length ? <>{person.relationship} of <List items={parents} /></> : person.relationship}</dd></div>
            {spouse && <div><dt><Heart size={14} /> Spouse</dt><dd><Link p={spouse} /></dd></div>}
            {children.length > 0 && <div><dt><Users size={14} /> Children</dt><dd><List items={children} /></dd></div>}
            <div><dt>Born</dt><dd className="muted">To be added</dd></div>
          </dl>

          <h3 className="profile__sub">Photo gallery</h3>
          <div className="profile__gallery">
            {gallery.map((src, i) => (
              <div key={src || i} className="gallery-tile">
                {src ? <img src={src} alt={`${person.fullName} ${i + 1}`} loading="lazy" /> : <><ImageIcon size={22} /><span>Photo coming soon</span></>}
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
