import { useEffect } from 'react';
import Hero from '../components/Hero.jsx';
import ProjectGrid from '../components/ProjectGrid.jsx';
import Skills from '../components/Skills.jsx';
import Certificates from '../components/Certificates.jsx';
import Contact from '../components/Contact.jsx';
import { profile } from '../data/profile.js';
import { StackTicker } from '../components/fun.jsx';

export default function Home() {
  useEffect(() => { document.title = profile.name; }, []);
  return (
    <>
      <Hero />
      <StackTicker />
      <ProjectGrid />
      <Skills />
      <Certificates />
      <Contact />
    </>
  );
}
