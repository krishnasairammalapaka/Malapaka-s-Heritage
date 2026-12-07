import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Hero from '../components/Hero';
import FamilyTree from '../components/FamilyTree';
import Reveal from '../components/Reveal';
import Footer from '../components/Footer';
import { familyMembers } from '../data/familyData';
import { scrollToId } from '../utils/scroll';

export default function Home() {
  const location = useLocation();

  // Navbar links from other pages navigate here with state.scrollTo.
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (!target) return undefined;
    const t = setTimeout(() => (target === 'top' ? window.scrollTo({ top: 0 }) : scrollToId(target)), 120);
    return () => clearTimeout(t);
  }, [location.state]);

  const stats = useMemo(() => {
    const generations = Math.max(...familyMembers.map((p) => p.generation));
    const branches = new Set(familyMembers.filter((p) => p.generation === 2).map((p) => p.branch)).size;
    return [
      { value: familyMembers.length, label: 'Family members' },
      { value: generations, label: 'Generations' },
      { value: branches, label: 'Branches' },
    ];
  }, []);

  return (
    <>
      <Hero stats={stats} />

      <section className="section section--tree" id="tree">
        <Reveal className="section__head">
          <p className="eyebrow">The Family Tree</p>
          <h2 className="section__title">From one couple, <em>many branches</em></h2>
          <p className="section__lead">
            Begin with our great grandparents and follow every branch down the generations. Select any portrait to open that person's story.
          </p>
        </Reveal>
        <FamilyTree />
      </section>

      <section className="section section--legacy">
        <Reveal className="section__head">
          <p className="eyebrow">Our Legacy</p>
          <h2 className="section__title">Roots that <em>keep us together</em></h2>
          <p className="section__lead">Stories, traditions and milestones are on their way. For now, discover the vision behind this heritage.</p>
          <Link to="/legacy" className="btn-outline">Read our legacy <ArrowRight size={16} /></Link>
        </Reveal>
      </section>
      <Footer />
    </>
  );
}
