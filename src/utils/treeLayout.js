/**
 * Family tree layout engine (pure functions, no React).
 *
 * Concepts
 *  - A "unit" is a bloodline person plus their spouse (if any). Units are the nodes of the tree.
 *  - A unit's children are the people whose `parentIds` contain the bloodline person.
 *  - Layout is a classic "tidy tree": every unit gets the width of its whole visible subtree,
 *    children are placed side by side, and the parent is centred above its children block.
 *    This keeps the tree symmetrical and makes overlaps impossible at any depth.
 *  - Connectors: trunk (from the couple's centre down) -> horizontal bus -> one drop per child.
 */
export const LAYOUT = {
  cardW: 172,
  cardH: 226,
  spouseGap: 48,
  siblingGap: 40,
  levelGap: 128,
  avatarCy: 76, // vertical centre of the avatar inside a card (spouse link sits here)
  padX: 90,
  padY: 40,
  radius: 18, // corner radius of the connector bus
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const toRoman = (n) => ROMAN[n] || String(n);

/** Builds lookup maps and the unit hierarchy from the flat people list. */
export function buildFamilyIndex(people) {
  const byId = new Map(people.map((p) => [p.id, p]));
  const units = new Map();

  people
    .filter((p) => p.isBloodline !== false)
    .forEach((p) => {
      units.set(p.id, {
        id: p.id,
        person: p,
        spouse: p.spouseId ? byId.get(p.spouseId) || null : null,
        children: [],
        generation: p.generation,
      });
    });

  // Attach every unit to the unit of its (first bloodline) parent.
  let root = null;
  units.forEach((unit) => {
    const parentUnit = (unit.person.parentIds || []).map((id) => units.get(id)).find(Boolean);
    if (parentUnit) parentUnit.children.push(unit);
    else if (!root) root = unit;
  });

  const maxGeneration = Math.max(...people.map((p) => p.generation));
  return { byId, units, root, maxGeneration };
}

export const getParents = (person, byId) => (person.parentIds || []).map((id) => byId.get(id)).filter(Boolean);
export const getChildren = (person, people) => people.filter((p) => (p.parentIds || []).includes(person.id));

/** Computes absolute positions of every visible unit plus the SVG connector geometry. */
export function computeLayout(root, collapsed, L = LAYOUT) {
  const unitWidth = (u) => (u.spouse ? L.cardW * 2 + L.spouseGap : L.cardW);
  const visibleKids = (u) => (collapsed.has(u.id) ? [] : u.children);
  const widths = new Map();

  // Pass 1 - width of each visible subtree (bottom-up).
  const measure = (u) => {
    const kids = visibleKids(u);
    const total = kids.reduce((sum, k, i) => sum + measure(k) + (i ? L.siblingGap : 0), 0);
    const w = Math.max(unitWidth(u), total);
    widths.set(u.id, w);
    return w;
  };
  const totalWidth = measure(root);

  const nodes = [];
  const edges = [];
  const dots = [];
  let maxDepth = 0;

  // Pass 2 - assign coordinates (top-down). `left` is the left edge of the subtree slot.
  const place = (u, left, depth) => {
    const slot = widths.get(u.id);
    const w = unitWidth(u);
    const cx = left + slot / 2;
    const x = cx - w / 2;
    const y = depth * (L.cardH + L.levelGap);
    const kids = visibleKids(u);
    maxDepth = Math.max(maxDepth, depth);
    nodes.push({
      id: u.id, unit: u, x, y, cx, w, depth,
      order: nodes.length,
      hasChildren: u.children.length > 0,
      isCollapsed: u.children.length > 0 && kids.length === 0,
    });

    if (!kids.length) return;
    const kidsTotal = kids.reduce((s, k, i) => s + widths.get(k.id) + (i ? L.siblingGap : 0), 0);
    let cursor = left + (slot - kidsTotal) / 2;
    const kidCx = [];
    kids.forEach((k) => {
      const kw = widths.get(k.id);
      place(k, cursor, depth + 1);
      kidCx.push(cursor + kw / 2);
      cursor += kw + L.siblingGap;
    });
    connectors(u, kids, cx, y, kidCx, depth, L, edges, dots);
  };
  place(root, 0, 0);

  return {
    nodes, edges, dots, maxDepth,
    width: totalWidth + L.padX * 2,
    height: (maxDepth + 1) * L.cardH + maxDepth * L.levelGap + L.padY * 2,
    offsetX: L.padX,
    offsetY: L.padY,
  };
}

/** trunk -> bus -> drops. Coordinates are relative to the tree origin (padding added by the view). */
function connectors(u, kids, cx, y, kidCx, depth, L, edges, dots) {
  const startY = y + (u.spouse ? L.avatarCy + 16 : L.cardH); // couples: descend from the marriage point
  const busY = y + L.cardH + L.levelGap / 2;
  const childY = y + L.cardH + L.levelGap;

  if (kidCx.length === 1 && Math.abs(kidCx[0] - cx) < 0.5) {
    edges.push({ id: `${u.id}:trunk`, depth, d: `M ${cx} ${startY} V ${childY}` });
    return;
  }
  const left = Math.min(...kidCx);
  const right = Math.max(...kidCx);
  const r = Math.min(L.radius, (right - left) / 2);

  edges.push({ id: `${u.id}:trunk`, depth, d: `M ${cx} ${startY} V ${busY}` });
  edges.push({
    id: `${u.id}:bus`, depth,
    d: `M ${left} ${busY + r} Q ${left} ${busY} ${left + r} ${busY} H ${right - r} Q ${right} ${busY} ${right} ${busY + r}`,
  });
  kids.forEach((k, i) => {
    const kx = kidCx[i];
    const isEnd = kx === left || kx === right;
    edges.push({ id: `${u.id}>${k.id}`, depth, d: `M ${kx} ${isEnd ? busY + r : busY} V ${childY}` });
  });
  dots.push({ id: `${u.id}:dot`, x: cx, y: busY, depth });
}

/** Case-insensitive match on full name, first name or branch. */
export function matchPeople(people, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return people.filter(
    (p) =>
      p.fullName.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      p.branch.toLowerCase().includes(q),
  );
}
