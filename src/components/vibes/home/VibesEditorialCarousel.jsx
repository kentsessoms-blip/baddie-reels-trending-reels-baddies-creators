import React, { useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";

const slides = [
  { key: "lifestyle", eyebrow: "Lifestyle", headline: "Live your vibe", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/d6fd73880_generated_image.png", alt: "Lifestyle category artwork, rooftop scene" },
  { key: "business", eyebrow: "Business", headline: "Build your brand", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/c9c57fda6_generated_image.png", alt: "Business category artwork, entrepreneur workspace" },
  { key: "beauty", eyebrow: "Beauty", headline: "Find your glow", image: "https://media.base44.com/images/public/6a55b9e7ca2863b45c4f7bdf/b7a3217ae_generated_image.png", alt: "Beauty category artwork, makeup vanity" },
];

export default function VibesEditorialCarousel({ onExplore }) {
  const scrollerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = useCallback((index) => {
    const scroller = scrollerRef.current;
    if (!scroller || !scroller.offsetWidth) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    scroller.scrollTo({ left: clamped * scroller.offsetWidth, behavior: "smooth" });
    setActiveIndex(clamped);
  }, []);

  const handleScroll = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !scroller.offsetWidth) return;
    const index = Math.round(scroller.scrollLeft / scroller.offsetWidth);
    setActiveIndex(Math.max(0, Math.min(slides.length - 1, index)));
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); scrollToIndex(activeIndex - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); scrollToIndex(activeIndex + 1); }
  }, [activeIndex, scrollToIndex]);

  return <section className="vp-carousel" aria-label="BaddieVibes category discovery" aria-roledescription="carousel">
    <div className="vp-carousel-stage">
      <div className="vp-carousel-scroller" ref={scrollerRef} onScroll={handleScroll} onKeyDown={handleKeyDown} tabIndex={0} role="group" aria-label="Category slides">
        {slides.map((slide, i) => <article key={slide.key} className="vp-carousel-slide" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}: ${slide.eyebrow}`}>
          <Image src={slide.image} alt={slide.alt} fittingType="fill" focalPointX={0.5} focalPointY={0.5} className="vp-carousel-img" />
          <div className="vp-carousel-shade" />
          <div className="vp-carousel-copy">
            <span className="vp-carousel-eyebrow">{slide.eyebrow}</span>
            <h2 className="vp-carousel-headline">{slide.headline}</h2>
            <button type="button" className="vp-cta" onClick={() => onExplore(slide.key)}>Explore {slide.eyebrow}</button>
          </div>
        </article>)}
      </div>
      <button type="button" className="vp-carousel-arrow vp-carousel-prev" onClick={() => scrollToIndex(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous slide"><ChevronLeft /></button>
      <button type="button" className="vp-carousel-arrow vp-carousel-next" onClick={() => scrollToIndex(activeIndex + 1)} disabled={activeIndex === slides.length - 1} aria-label="Next slide"><ChevronRight /></button>
    </div>
    <div className="vp-carousel-dots" role="tablist" aria-label="Choose slide">
      {slides.map((slide, i) => <button key={slide.key} type="button" role="tab" aria-selected={activeIndex === i} aria-label={`Go to ${slide.eyebrow} slide`} onClick={() => scrollToIndex(i)} className={activeIndex === i ? "vp-carousel-dot vp-carousel-dot-on" : "vp-carousel-dot"} />)}
    </div>
  </section>;
}