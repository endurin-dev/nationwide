"use client";

import { ReactNode, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import s from "./ProductSection.module.css";

export function ProductRow({ label, children }: { label: string; children: ReactNode }) {
    const row = useRef<HTMLDivElement>(null);
    const move = (direction: number) => row.current?.scrollBy({ left: direction * row.current.clientWidth, behavior: "smooth" });

    return (
        <div className={s.wrap}>
            <button type="button" className={`${s.arrow} ${s.prev}`} onClick={() => move(-1)} aria-label={`Previous: ${label}`}><ChevronLeft size={18} /></button>
            <div className={s.row} ref={row}>{children}</div>
            <button type="button" className={`${s.arrow} ${s.next}`} onClick={() => move(1)} aria-label={`Next: ${label}`}><ChevronRight size={18} /></button>
        </div>
    );
}