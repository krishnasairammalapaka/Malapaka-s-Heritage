import { Camera } from 'lucide-react';
import Reveal from '../components/Reveal';
import Footer from '../components/Footer';

export default function Gallery() {
  return (
    <>
      <main className="page">
        <Reveal className="page__head">
          <p className="eyebrow">Gallery</p>
          <h1 className="page__title">Moments, <em>framed</em></h1>
          <p className="section__lead">A visual placeholder for the family photo gallery - coming soon.</p>
        </Reveal>
        <div className="gallery-grid">
          {Array.from({ length: 9 }, (_, i) => (
            <Reveal key={i} delay={(i % 3) * 0.1} className={`gallery-frame ${i % 4 === 0 ? 'is-tall' : ''}`}>
              <Camera size={26} strokeWidth={1.3} />
              <span>Photo coming soon</span>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
