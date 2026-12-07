import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { scrollToId } from '../utils/scroll';

const LINKS = [
  { label: 'Home', to: '/', key: 'home' },
  { label: 'Family Tree', to: '/', key: 'tree', section: 'tree' },
  { label: 'Our Legacy', to: '/legacy', key: 'legacy' },
  { label: 'Gallery', to: '/gallery', key: 'gallery' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState('home');

  useEffect(() => setOpen(false), [pathname]);

  // Style the bar once the page scrolls, and track whether the tree section is on screen.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const tree = document.getElementById('tree');
      setSection(tree && tree.getBoundingClientRect().top < window.innerHeight * 0.4 ? 'tree' : 'home');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const go = (e, link) => {
    setOpen(false);
    if (link.to !== '/') return; // normal route link
    e.preventDefault();
    const id = link.section || 'top';
    if (pathname === '/') {
      if (id === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else scrollToId(id);
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };

  const isActive = (link) => {
    if (link.key === 'home') return pathname === '/' && section === 'home';
    if (link.key === 'tree') return pathname === '/' && section === 'tree';
    return pathname === link.to;
  };

  return (
    <header className={`navbar ${scrolled || open ? 'is-solid' : ''}`}>
      <div className="navbar__inner">
        <Link to="/" className="brand" onClick={(e) => go(e, LINKS[0])} aria-label="MALAPAKA'S home">
          <img className="brand__logo" src="/logo-mark.png" alt="" width="90" height="46" decoding="async" />
          <span className="brand__name">MALAPAKA'S</span>
        </Link>

        <nav className="navbar__links" aria-label="Primary">
          {LINKS.map((l) => (
            <NavLink key={l.key} to={l.to} onClick={(e) => go(e, l)} className={`nav-link ${isActive(l) ? 'is-active' : ''}`}>
              {l.label}
              {isActive(l) && <motion.span layoutId="nav-underline" className="nav-link__bar" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="navbar__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="navbar__drawer" aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {LINKS.map((l, i) => (
              <motion.div key={l.key} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i + 0.1 }}>
                <NavLink to={l.to} onClick={(e) => go(e, l)} className={`drawer-link ${isActive(l) ? 'is-active' : ''}`}>{l.label}</NavLink>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
