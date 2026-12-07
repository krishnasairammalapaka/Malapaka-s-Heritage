import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { Heart, Maximize2, Minus, Plus, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import PersonCard from './PersonCard';
import PersonProfile from './PersonProfile';
import SearchBar from './SearchBar';
import useFamilyData from '../hooks/useFamilyData';
import { LAYOUT as L, buildFamilyIndex, computeLayout, matchPeople, toRoman } from '../utils/treeLayout';

const MIN_SCALE = 0.35;
const MAX_SCALE = 1.5;
const EASE = [0.22, 1, 0.36, 1];
const NO_COLLAPSE = new Set();
const defaultScale = () => (window.innerWidth < 640 ? 0.7 : 0.85);

/**
 * The heart of the site: a pannable, zoomable vertical family tree.
 * Layout maths lives in utils/treeLayout.js; this component renders it (cards = HTML, connectors = SVG).
 */
export default function FamilyTree() {
  const people = useFamilyData();
  const index = useMemo(() => buildFamilyIndex(people), [people]);

  const [collapsed, setCollapsed] = useState(() => new Set());
  const [query, setQuery] = useState('');
  const [scale, setScale] = useState(defaultScale);
  const [selectedId, setSelectedId] = useState(null);
  const [intro, setIntro] = useState(true); // staggered reveal only on first appearance

  const reduce = useReducedMotion();
  const viewportRef = useRef(null);
  const stageRef = useRef(null);
  const scaleRef = useRef(scale);
  const anchorRef = useRef(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startY: 0, left: 0, lastY: 0 });
  const inView = useInView(stageRef, { once: true, amount: 0.08 });

  const searching = query.trim().length > 0;
  // While searching, every branch is expanded so that matches are never hidden.
  const effectiveCollapsed = searching ? NO_COLLAPSE : collapsed;
  const layout = useMemo(() => computeLayout(index.root, effectiveCollapsed), [index, effectiveCollapsed]);
  const matches = useMemo(() => matchPeople(people, query), [people, query]);
  const matchIds = useMemo(() => new Set(matches.map((p) => p.id)), [matches]);
  const visibleGen = layout.maxDepth + 1;
  const selected = selectedId ? index.byId.get(selectedId) : null;

  useEffect(() => {
    if (!inView) return undefined;
    const t = setTimeout(() => setIntro(false), 4200);
    return () => clearTimeout(t);
  }, [inView]);

  /* ---------- zoom ---------- */
  const changeScale = useCallback((next) => {
    const vp = viewportRef.current;
    const prev = scaleRef.current;
    const value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(next * 100) / 100));
    if (value === prev) return;
    if (vp) anchorRef.current = (vp.scrollLeft + vp.clientWidth / 2) / prev; // keep the view centred
    scaleRef.current = value;
    setScale(value);
  }, []);

  useLayoutEffect(() => {
    const vp = viewportRef.current;
    if (!vp || anchorRef.current == null) return;
    vp.scrollLeft = anchorRef.current * scale - vp.clientWidth / 2;
    anchorRef.current = null;
  }, [scale]);

  const centerRoot = useCallback(() => {
    const vp = viewportRef.current;
    if (vp) vp.scrollLeft = (vp.scrollWidth - vp.clientWidth) / 2;
  }, []);

  useLayoutEffect(centerRoot, [centerRoot]); // start centred on the founding couple

  const reset = () => {
    scaleRef.current = defaultScale();
    setScale(scaleRef.current);
    requestAnimationFrame(centerRoot);
  };

  // Ctrl / Cmd + wheel zooms the tree (plain wheel keeps scrolling the page).
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      changeScale(scaleRef.current + (e.deltaY < 0 ? 0.08 : -0.08));
    };
    vp.addEventListener('wheel', onWheel, { passive: false });
    return () => vp.removeEventListener('wheel', onWheel);
  }, [changeScale]);

  /* ---------- drag to pan (mouse). Touch devices use native scrolling. ---------- */
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const vp = viewportRef.current;
    drag.current = { active: true, moved: false, startX: e.clientX, startY: e.clientY, left: vp.scrollLeft, lastY: e.clientY };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const vp = viewportRef.current;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
      d.moved = true; // from now on this is a pan, not a click
      vp.setPointerCapture(e.pointerId);
      vp.classList.add('is-dragging');
    }
    vp.scrollLeft = d.left - (e.clientX - d.startX);
    window.scrollBy(0, d.lastY - e.clientY);
    d.lastY = e.clientY;
  };
  const endDrag = () => {
    drag.current.active = false;
    viewportRef.current?.classList.remove('is-dragging');
  };
  const swallowClickAfterPan = (e) => {
    if (drag.current.moved) { e.stopPropagation(); e.preventDefault(); drag.current.moved = false; }
  };

  /* ---------- navigation helpers ---------- */
  const centerOnPerson = useCallback((id, vertical) => {
    const node = layout.nodes.find((n) => n.unit.person.id === id || n.unit.spouse?.id === id);
    const vp = viewportRef.current;
    if (!node || !vp) return;
    let px = node.cx;
    if (node.unit.spouse) px += (node.unit.person.id === id ? -1 : 1) * ((L.cardW + L.spouseGap) / 2);
    const behavior = reduce ? 'auto' : 'smooth';
    vp.scrollTo({ left: (px + layout.offsetX) * scaleRef.current - vp.clientWidth / 2, behavior });
    if (vertical) {
      const top = vp.getBoundingClientRect().top + window.scrollY + (node.y + layout.offsetY) * scaleRef.current - window.innerHeight / 3;
      window.scrollTo({ top, behavior });
    }
  }, [layout, reduce]);

  // When the search text changes, bring the first match into view horizontally.
  useEffect(() => {
    if (matches[0]) centerOnPerson(matches[0].id, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  /* ---------- expand / collapse ---------- */
  const toggle = (id) => setCollapsed((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const showGenerations = (n) => {
    const next = new Set();
    index.units.forEach((u) => { if (u.generation === n && u.children.length) next.add(u.id); });
    setCollapsed(next);
  };

  /* ---------- timing helpers ---------- */
  const dur = (s) => (reduce ? 0 : s);
  const off = { x: layout.offsetX, y: layout.offsetY };
  const W = layout.width;
  const H = layout.height;

  return (
    <div className="tree">
      <div className="tree__toolbar">
        <SearchBar query={query} onChange={setQuery} matches={matches} onJump={(id) => centerOnPerson(id, true)} />
        <div className="tree__gens" role="group" aria-label="Show generations">
          <span className="tree__gens-label">Show</span>
          {Array.from({ length: index.maxGeneration }, (_, i) => i + 1).map((n) => (
            <button
              key={n} type="button"
              className={`chip chip--gen ${!searching && visibleGen === n ? 'is-active' : ''}`}
              onClick={() => { setQuery(''); showGenerations(n); }}
              aria-pressed={!searching && visibleGen === n}
            >
              {n === 1 ? 'Founders' : `Gen ${toRoman(n)}`}
            </button>
          ))}
          <button type="button" className="chip chip--gen" onClick={() => { setQuery(''); setCollapsed(new Set()); }}>
            <Maximize2 size={13} /> Expand all
          </button>
        </div>
        <p className="tree__hint">Swipe or drag to pan &middot; Zoom with the buttons or Ctrl + scroll &middot; Tap a portrait for the profile</p>
      </div>

      <div className="tree__shell">
        <div
          ref={viewportRef}
          className="tree__viewport"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={swallowClickAfterPan}
          tabIndex={0}
          aria-label="Family tree. Scroll horizontally to explore."
        >
          <div ref={stageRef} className="tree__stage" style={{ width: W * scale, height: H * scale }}>
            <div
              className="tree__canvas"
              style={{
                width: W, height: H, transform: `scale(${scale})`,
                '--card-w': `${L.cardW}px`, '--card-h': `${L.cardH}px`, '--spouse-gap': `${L.spouseGap}px`, '--avatar-cy': `${L.avatarCy}px`,
              }}
            >
              {/* Connectors: trunk -> bus -> drops, drawn in gold */}
              <svg className="tree__lines" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
                <g transform={`translate(${off.x} ${off.y})`}>
                  {layout.edges.map((e) => (
                    <motion.path
                      key={e.id} d={e.d}
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: inView ? 1 : 0, opacity: inView ? 1 : 0 }}
                      transition={{ duration: dur(1), delay: dur(intro ? e.depth * 0.4 + 0.5 : 0.2), ease: 'easeInOut' }}
                    />
                  ))}
                  {layout.dots.map((d) => (
                    <motion.circle
                      key={d.id} cx={d.x} cy={d.y} r={3.5}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: inView ? 1 : 0, scale: inView ? 1 : 0 }}
                      transition={{ duration: dur(0.5), delay: dur(intro ? d.depth * 0.4 + 0.9 : 0.4) }}
                    />
                  ))}
                </g>
              </svg>

              <AnimatePresence>
                {layout.nodes.map((node) => {
                  const { unit } = node;
                  const delay = dur(intro ? node.depth * 0.4 + (node.order % 6) * 0.06 : 0);
                  const x = node.x + off.x;
                  const y = node.y + off.y;
                  const cardProps = (p) => ({
                    person: p,
                    onSelect: setSelectedId,
                    highlighted: searching && matchIds.has(p.id),
                    dimmed: searching && !matchIds.has(p.id),
                  });
                  return (
                    <motion.div
                      key={node.id}
                      className="tree-node"
                      style={{ width: node.w, height: L.cardH }}
                      initial={{ opacity: 0, x, y: y + 28 }}
                      animate={{ opacity: inView ? 1 : 0, x, y: inView ? y : y + 28 }}
                      exit={{ opacity: 0, scale: 0.92, transition: { duration: dur(0.25) } }}
                      transition={{
                        opacity: { duration: dur(0.8), delay },
                        x: { duration: dur(0.6), ease: EASE },
                        y: { duration: dur(0.7), ease: EASE, delay },
                      }}
                    >
                      <PersonCard {...cardProps(unit.person)} style={{ left: 0 }} />
                      {unit.spouse && (
                        <>
                          <span className="spouse-line" aria-hidden="true" />
                          <span className="spouse-ring" title="Married" aria-hidden="true"><Heart size={11} /></span>
                          <PersonCard {...cardProps(unit.spouse)} style={{ left: L.cardW + L.spouseGap }} />
                        </>
                      )}
                      {node.hasChildren && !searching && (
                        <button
                          type="button"
                          className={`tree-toggle ${node.isCollapsed ? 'is-collapsed' : ''}`}
                          onClick={() => toggle(node.id)}
                          aria-expanded={!node.isCollapsed}
                          aria-label={`${node.isCollapsed ? 'Expand' : 'Collapse'} ${unit.person.fullName}'s descendants`}
                        >
                          {node.isCollapsed ? <><Plus size={12} />{unit.children.length}</> : <Minus size={12} />}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="tree__floating">
          <div className="zoom" role="group" aria-label="Zoom controls">
            <button type="button" onClick={() => changeScale(scale - 0.1)} disabled={scale <= MIN_SCALE} aria-label="Zoom out"><ZoomOut size={18} /></button>
            <span className="zoom__value" aria-live="polite">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => changeScale(scale + 0.1)} disabled={scale >= MAX_SCALE} aria-label="Zoom in"><ZoomIn size={18} /></button>
            <button type="button" onClick={reset} aria-label="Reset zoom and position"><RotateCcw size={17} /></button>
          </div>
        </div>
      </div>

      <PersonProfile
        person={selected} people={people} byId={index.byId}
        onClose={() => setSelectedId(null)} onNavigate={setSelectedId}
      />
    </div>
  );
}
