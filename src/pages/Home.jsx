import React from 'react';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Projects from '../components/sections/Projects';
import LatestBlog from '../components/sections/LatestBlog';
import Contact from '../components/sections/Contact';

const Home = () => {
  return (
    <main className="min-h-screen">
      <Hero />
      <Projects />
      <About />
      <LatestBlog />
      <Contact />
    </main>
  );
};

export default Home;
