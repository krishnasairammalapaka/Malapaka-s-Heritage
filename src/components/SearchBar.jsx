import { Search, X } from 'lucide-react';

/** Search by full name, first name or branch. Matching members are highlighted in the tree. */
export default function SearchBar({ query, onChange, matches, onJump }) {
  const active = query.trim().length > 0;
  return (
    <div className="search">
      <label className="search__field">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by name or family branch..."
          aria-label="Search the family tree"
        />
        {active && (
          <button type="button" className="search__clear" onClick={() => onChange('')} aria-label="Clear search">
            <X size={16} />
          </button>
        )}
      </label>
      {active && (
        <div className="search__results" role="status">
          <span className="search__count">
            {matches.length ? `${matches.length} member${matches.length > 1 ? 's' : ''} found` : 'No family members found'}
          </span>
          {matches.slice(0, 8).map((p) => (
            <button key={p.id} type="button" className="chip" onClick={() => onJump(p.id)}>{p.fullName}</button>
          ))}
          {matches.length > 8 && <span className="search__count">+{matches.length - 8} more</span>}
        </div>
      )}
    </div>
  );
}
