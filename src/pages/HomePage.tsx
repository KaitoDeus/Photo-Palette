import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "../components/landing/Hero";
import Stats from "../components/landing/Stats";
import Season2Spotlight from "../components/landing/Season2Spotlight";
import Gallery from "../components/landing/Gallery";
import HowItWorks from "../components/landing/HowItWorks";
import Pricing from "../components/landing/Pricing";
import Testimonials from "../components/landing/Testimonials";
import PhotoBooth from "../features/photobooth/PhotoBooth";
import ThreeBackdropHost from "../components/three/ThreeBackdropHost";

const HomePage: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace("#", ""));
      if (element) {
        const timer = window.setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 80);
        return () => window.clearTimeout(timer);
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash]);

  return (
    <div className="relative font-sans">
      <ThreeBackdropHost />
      <div className="relative z-10">
        <Hero />
        <Stats />
        <Season2Spotlight />
        <Gallery />
        <HowItWorks />
        <Pricing />
        <Testimonials />
      </div>
      <div className="relative z-20">
        <PhotoBooth />
      </div>
    </div>
  );
};

export default HomePage;
