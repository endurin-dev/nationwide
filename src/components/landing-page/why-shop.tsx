import { BadgeCheck, Sparkles, Truck } from "lucide-react";

export function WhyShop() {
  return (
    <section className="why-shop" id="why-shop">
      <div className="why-shop-copy">
        <span className="section-kicker">The Nationwide difference</span>
        <h2>Good shopping, made simple.</h2>
        <p>Explore everyday essentials and exciting finds with a smooth, dependable shopping experience.</p>
      </div>
      <div className="why-shop-points">
        <div><Truck size={23} /><b>Delivery across Sri Lanka</b><span>From checkout to your doorstep</span></div>
        <div><BadgeCheck size={23} /><b>Trusted shopping</b><span>Clear product and order details</span></div>
        <div><Sparkles size={23} /><b>Great finds, fair prices</b><span>Something for every day</span></div>
      </div>
      <div className="why-shop-mark">Shop local.<br /><b>Support Sri Lanka.</b></div>
    </section>
  );
}
