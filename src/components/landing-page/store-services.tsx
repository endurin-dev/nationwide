import { ArrowRight, BadgeCheck, Package, Sparkles } from "lucide-react";

export function StoreServices() {
  return (
    <section className="promo-grid" aria-label="Store services">
      <div className="promo-panel promo-delivery"><span className="promo-icon"><Package size={30} /></span><div><b>Islandwide delivery</b><span>Fast and convenient delivery across Sri Lanka</span></div><ArrowRight size={19} /></div>
      <div className="promo-panel promo-secure"><span className="promo-icon"><BadgeCheck size={32} /></span><div><b>Shop with confidence</b><span>Secure checkout and trusted service</span></div><ArrowRight size={19} /></div>
      <a className="promo-panel promo-support" href="#contact"><span className="promo-icon"><Sparkles size={30} /></span><div><b>Need a hand?</b><span>Our team is here to help you</span></div><ArrowRight size={19} /></a>
    </section>
  );
}
