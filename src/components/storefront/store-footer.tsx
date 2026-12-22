"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowUp, Mail, MapPin, Phone, Send } from "lucide-react";
import s from "./StoreFooter.module.css";

const configured = process.env.NEXT_PUBLIC_STORE_NAME;
const storeName = configured && configured !== "Your Store" ? configured : "Nationwide Limited.lk";

const quickLinks = [
  ["Home", "/"], ["Shop", "/#products"], ["Deals", "/?deals=1#products"],
  ["New Arrivals", "/?new=1#products"], ["About Us", "/#why-shop"], ["Contact Us", "#contact"],
];
const careLinks = ["Contact Us", "Delivery Information", "Returns & Refunds", "FAQs", "Track Your Order"];

// Replace "#" with your real profile links.
const socials = [
  { name: "Facebook", href: "#", icon: <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H7.7V13h2.7v8z" fill="currentColor" /> },
  { name: "YouTube", href: "#", icon: <><rect x="3" y="6" width="18" height="12" rx="3.5" fill="currentColor" /><path d="M10 9l5 3-5 3z" fill="#05275f" /></> },
  { name: "Instagram", href: "#", icon: <g fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.6" /><path d="M16.8 7.2h.01" strokeLinecap="round" strokeWidth="2.6" /></g> },
  { name: "WhatsApp", href: "#", icon: <><path d="M4 20l1.2-4A8.3 8.3 0 1 1 8.2 19z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M9 8.2c.3-.4 1-.4 1.2 0l.8 1.9-.7.9c.7 1.4 1.7 2.4 3.1 3.1l.8-.9 1.900.9c0 1.2-.9 1.8-1.9 1.800-3 0-6.200-3.200-6.200-6.100 0-.700.500-1.300 1-1.600z" fill="currentColor" /></> },
];

export function StoreFooter() {
  const [message, setMessage] = useState("");

  function subscribe(e: FormEvent) {
    e.preventDefault();
    // TODO: send the email to your newsletter service here.
    setMessage("Subscriptions aren’t available yet. Please check back soon.");
  }

  return (
    <>
      <section className={s.newsletter} aria-label="Newsletter">
        <div className={s.banner}>
          <span className={s.badge}><Send size={26} fill="currentColor" /></span>
          <div>
            <h2>Stay Updated with Our Latest Offers!</h2>
            <p>Subscribe to our newsletter and never miss out on the best deals.</p>
          </div>
          <form onSubmit={subscribe}>
            <input type="email" required placeholder="Enter your email address" aria-label="Email address" />
            <button type="submit">Subscribe</button>
            <small role="status">{message}</small>
          </form>
          <Send className={s.plane} size={44} fill="currentColor" aria-hidden />
        </div>
      </section>

      <footer className={s.footer} id="contact">
        <div className={s.grid}>
          <div className={s.brand}>
            <Link href="/" aria-label={`${storeName} home`}><img src="/branding/nationwide-logo.png" alt={storeName} /></Link>
            <p>Your trusted e-commerce partner in Sri Lanka. Discover a wide range of products at the best prices.</p>
            <div className={s.socials}>
              {socials.map((x) => (
                <a key={x.name} href={x.href} aria-label={x.name}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>{x.icon}</svg></a>
              ))}
            </div>
          </div>

          <nav className={s.column} aria-label="Quick links">
            <h3>Quick Links</h3>
            {quickLinks.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </nav>

          <nav className={s.column} aria-label="Customer care">
            <h3>Customer Care</h3>
            {careLinks.map((label) => <a key={label} href="#contact">{label}</a>)}
          </nav>

          <address className={`${s.column} ${s.touch}`}>
            <h3>Get in Touch</h3>
            <a href="tel:+94112345678"><i><Phone size={14} /></i>+94 11 234 5678</a>
            <a href="mailto:hello@nationwide.lk"><i><Mail size={14} /></i>hello@nationwide.lk</a>
            <span><i><MapPin size={14} /></i><span>No. 123, Galle Road,<br />Colombo, Sri Lanka</span></span>
          </address>

          <p className={s.promise}>Shop local.<br /><b>Support Sri Lanka.</b></p>
        </div>

        <div className={s.bottom}>
          <span>© {new Date().getFullYear()} {storeName}. All rights reserved.</span>
          <div>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <span aria-hidden>|</span>
            <Link href="/privacy">Privacy Policy</Link>
            <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><ArrowUp size={20} /></button>
          </div>
        </div>
      </footer>
    </>
  );
}