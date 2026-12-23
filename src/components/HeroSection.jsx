import React from 'react';
import Cairn from './Cairn';
import useStoneRoute from '../hooks/useStoneRoute';
import './HeroSection.css';

const HeroSection = () => {
  const open = useStoneRoute();

  return (
    <section className="hero" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1>Intelligent solutions built by people who understand cargo.</h1>
          <p className="lead">
            Pebbl builds bespoke software, automation, and intelligence systems for the air cargo
            industry, where industry experts define the problems and modern engineers build what
            actually matters.
          </p>
        </div>
        <Cairn labelled onPick={open} />
      </div>
    </section>
  );
};

export default HeroSection;
