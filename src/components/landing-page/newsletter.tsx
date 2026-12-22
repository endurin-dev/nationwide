import { Sparkles } from "lucide-react";

export function Newsletter() {
  return (
    <section className="newsletter" id="newsletter">
      <div className="newsletter-icon" aria-hidden="true"><Sparkles size={24} /></div>
      <div className="newsletter-copy"><b>Stay updated with our latest offers</b><span>Subscribe to our newsletter and never miss a deal.</span></div>
      <form action="#newsletter" className="newsletter-form">
        <label className="sr-only" htmlFor="newsletter-email">Email address</label>
        <input id="newsletter-email" type="email" name="email" placeholder="Enter your email address" required />
        <button type="submit">Subscribe</button>
      </form>
    </section>
  );
}
