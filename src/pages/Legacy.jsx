import { BookOpen, Heart, Landmark } from 'lucide-react';
import Reveal from '../components/Reveal';
import Footer from '../components/Footer';

const PILLARS = [
  { icon: Landmark, title: 'Our Roots', text: 'The story of how our family began will be told here - the places, the people and the decisions that shaped us.' },
  { icon: Heart, title: 'Our Values', text: 'The principles passed from one generation to the next: unity, respect, generosity and resilience.' },
  { icon: BookOpen, title: 'Our Stories', text: 'Memories, milestones and traditions collected from every branch of the family, preserved for those yet to come.' },
];

export default function Legacy() {
  return (
    <>
      <main className="page">
        <Reveal className="page__head">
          <p className="eyebrow">Our Legacy</p>
          <h1 className="page__title">A heritage worth <em>preserving</em></h1>
          <p className="section__lead">This page is a placeholder for the family's history. Content will be added in a future update.</p>
        </Reveal>
        <div className="pillars">
          {PILLARS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.12} className="pillar">
              <Icon size={26} strokeWidth={1.4} />
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
