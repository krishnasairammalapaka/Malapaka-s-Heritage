/** Circular portrait. Shows the photo when available, otherwise a gold monogram placeholder. */
export default function Avatar({ person, size = 108, className = '' }) {
  const long = (person.initials || '').length > 2;
  const style = { width: size, height: size, fontSize: size * (long ? 0.27 : 0.36) };
  return (
    <span className={`avatar ${className}`} style={style}>
      {person.photo ? (
        <img src={person.photo} alt={person.fullName} loading="lazy" draggable="false" />
      ) : (
        <span className="avatar__initials" aria-hidden="true">{person.initials}</span>
      )}
    </span>
  );
}
