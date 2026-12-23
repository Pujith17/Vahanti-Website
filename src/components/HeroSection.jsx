import React from 'react';
import Cairn from './Cairn';
import './HeroSection.css';

const HeroSection = () => (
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
      <Cairn labelled />
    </div>
  </section>
);

export default HeroSection;
