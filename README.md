# MALAPAKA'S - Family Heritage Website

A premium, cinematic black-and-gold family heritage site. The landing page shows the complete
family tree - founding couple, their seven married children, grandchildren and great-grandchildren -
as a connected, zoomable, searchable tree. Click any portrait to open an animated profile.

**Stack:** React 18 + JavaScript (Vite), CSS3, Framer Motion, Lucide React, React Router, custom SVG
connectors - and a Node.js/Express REST API foundation. (No Next.js, no TypeScript.)

## Quick start

Requires **Node.js 18+**.

```bash
# 1. install dependencies (frontend + server)
npm run install:all

# 2. start the website  ->  http://localhost:5173
npm run dev

# 3. (optional, second terminal) start the API  ->  http://localhost:5000
npm run server
```

The site works on its own with the bundled sample data. To make the tree load from the API instead,
copy `.env.example` to `.env`, set `VITE_USE_API=true`, and keep the server running.

Production build: `npm run build`, then `npm run server` also serves the built site from `dist/`.

## Features

- Responsive navbar with animated underline and mobile menu; Home, Family Tree, Our Legacy, Gallery
- Cinematic hero with animated glow, gold dust and a faint drawing tree, plus smooth scroll to the tree
- True hierarchical tree: couples are joined by a spouse ring, children hang from a trunk -> bus -> drop
  connector structure, parents are centred over their children, SVG lines draw in on reveal
- Search by full name, first name or branch with highlighting, dimming and jump-to chips
- Zoom in / out / reset (buttons or Ctrl + scroll), drag-to-pan on desktop, native touch scrolling on mobile
- Expand / collapse any branch, or show only up to a chosen generation
- Animated profile modal (photo, relationship, branch, spouse, parents, children, bio, gallery placeholders)
- Reduced-motion support (`prefers-reduced-motion` and Framer Motion `MotionConfig`)

## Project structure

```
src/
  components/  Navbar, Hero, FamilyTree, PersonCard, PersonProfile, SearchBar, Avatar, Reveal, Footer
  pages/       Home, Legacy, Gallery
  data/        familyData.js        <- sample family (placeholders)
  utils/       treeLayout.js        <- layout + connector maths (well commented)
  hooks/       useFamilyData.js     services/api.js
  styles/      variables, base, navbar, hero, tree, profile, pages
server/
  server.js, routes/, controllers/, data/family.json
```

## Adding real family members

Every person is one object with a unique `id` (see the header comment in `src/data/familyData.js`):

```js
{ id: 'c1d', firstName: 'Real Name', lastName: 'Malapaka', fullName: 'Real Name Malapaka',
  gender: 'female', generation: 3, relationship: 'Granddaughter', branch: 'Branch of Son One',
  initials: 'RN', isBloodline: true, spouseId: null, parentIds: ['s1', 's1w'],
  bio: '...', photo: '/photos/real-name.jpg', gallery: [] }
```

- A person who marries in has `isBloodline: false` and `spouseId` pointing to their partner (set `spouseId` on both).
- Children list both parents in `parentIds`; they are drawn under the couple.
- Put photos in `public/photos/` and reference them as `/photos/file.jpg`.
- Unlimited generations: just keep increasing `generation`.
- Keep `server/data/family.json` in sync (same shape) if you use the API.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/family` | All members (`?branch=` and `?generation=` filters) |
| GET | `/api/family/search?q=` | Search by name or branch |
| GET | `/api/family/:id` | One member with parents, spouse and children |

Not included yet (by design): database, authentication, admin dashboard, photo uploads, face recognition.

## Customising the look

Colors and fonts are CSS variables in `src/styles/variables.css`. Card and spacing dimensions for the
tree are in `LAYOUT` at the top of `src/utils/treeLayout.js`.
