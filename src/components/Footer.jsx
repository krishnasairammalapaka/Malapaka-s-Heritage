export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer__brand">MALAPAKA'S</p>
      <p className="footer__text">Preserving our roots for every generation to come.</p>
      <p className="footer__small">&copy; {new Date().getFullYear()} The Malapaka Family</p>
    </footer>
  );
}
