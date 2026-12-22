"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Headphones, PackageCheck, ShoppingBag, Truck } from "lucide-react";
import s from "./HeroSlider.module.css";

export type Slide = { kicker: string; title: string; tagline: string; href: string; image?: string };

export function HeroSlider({ slides }: { slides: Slide[] }) {
    const [index, setIndex] = useState(0);
    const count = slides.length;
    const current = count ? index % count : 0;
    const slide = slides[current];
    if (!slide) return null;
    const go = (step: number) => setIndex((current + step + count) % count);

    return (
        <section className={s.hero} aria-roledescription={count > 1 ? "carousel" : undefined} aria-label="Featured offers">
            <div className={s.copy}>
                <p className={s.kicker}>{slide.kicker}</p>
                <h1>{slide.title}</h1>
                <p className={s.tagline}>{slide.tagline}</p>
                <Link className={s.cta} href={slide.href}>Explore the collection <ArrowRight size={18} /></Link>
                <ul className={s.promises}>
                    <li><PackageCheck size={20} /><span>Carefully selected finds</span></li>
                    <li><Truck size={20} /><span>Islandwide delivery</span></li>
                    <li><Headphones size={20} /><span>Here when you need us</span></li>
                </ul>
            </div>
            <div className={s.art}>
                {slide.image
                    ? <Link href={slide.href} tabIndex={-1} aria-hidden="true"><img src={slide.image} alt="" /></Link>
                    : <div className={s.artFallback} aria-hidden="true"><ShoppingBag size={86} strokeWidth={1} /><span>Nationwide</span></div>}
            </div>

            {count > 1 && (
                <>
                    <button type="button" className={`${s.arrow} ${s.prev}`} onClick={() => go(-1)} aria-label="Previous slide"><ChevronLeft size={20} /></button>
                    <button type="button" className={`${s.arrow} ${s.next}`} onClick={() => go(1)} aria-label="Next slide"><ChevronRight size={20} /></button>
                    <div className={s.dots} aria-label="Choose a featured offer">
                        {slides.map((item, i) => (
                            <button type="button" key={item.href} className={i === current ? s.on : undefined} onClick={() => setIndex(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === current} />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}