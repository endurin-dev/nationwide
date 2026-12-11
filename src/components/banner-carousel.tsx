"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

type CarouselBanner = {
  id: string;
  imageUrl: string;
  altText: string;
  linkUrl: string | null;
};

export function BannerCarousel({ banners }: { banners: CarouselBanner[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (banners.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex(index => (index + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  function showPrevious() {
    setActiveIndex(index => (index - 1 + banners.length) % banners.length);
  }

  function showNext() {
    setActiveIndex(index => (index + 1) % banners.length);
  }

  return (
    <section className="home-banner-carousel" role="region" aria-label="Store promotions" aria-roledescription="carousel">
      {banners.map((banner, index) => (
        <div
          className={`home-banner-slide${index === activeIndex ? " is-active" : ""}`}
          key={banner.id}
          aria-hidden={index !== activeIndex}
          aria-roledescription="slide"
          aria-label={`${index + 1} of ${banners.length}`}
        >
          {banner.linkUrl
            ? <a href={banner.linkUrl} tabIndex={index === activeIndex ? 0 : -1}><img src={banner.imageUrl} alt={banner.altText} fetchPriority={index === 0 ? "high" : "auto"} /></a>
            : <img src={banner.imageUrl} alt={banner.altText} fetchPriority={index === 0 ? "high" : "auto"} />}
        </div>
      ))}
      {banners.length > 1 && (
        <>
          <button type="button" className="banner-arrow banner-arrow-previous" aria-label="Previous banner" onClick={showPrevious}><ChevronLeft size={22} /></button>
          <button type="button" className="banner-arrow banner-arrow-next" aria-label="Next banner" onClick={showNext}><ChevronRight size={22} /></button>
          <div className="banner-carousel-controls">
            <button type="button" className="banner-pause" aria-label={paused ? "Resume banner rotation" : "Pause banner rotation"} onClick={() => setPaused(value => !value)}>
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <div className="banner-dots">
              {banners.map((banner, index) => (
                <button
                  type="button"
                  key={banner.id}
                  className={index === activeIndex ? "is-active" : ""}
                  aria-label={`Show banner ${index + 1}`}
                  aria-pressed={index === activeIndex}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
