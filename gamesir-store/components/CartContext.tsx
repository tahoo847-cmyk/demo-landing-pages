"use client";
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { getProduct } from "@/lib/products";

export type Line = { handle: string; variantId: string; qty: number };
type Ctx = { lines: Line[]; open: boolean; setOpen: (b: boolean) => void; add: (h: string, v: string, q?: number) => void; setQty: (h: string, v: string, q: number) => void; remove: (h: string, v: string) => void; count: number; subtotal: number };
const C = createContext<Ctx | null>(null);
const KEY = "store-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines]);
  const api = useMemo<Ctx>(() => {
    const same = (l: Line, h: string, v: string) => l.handle === h && l.variantId === v;
    return {
      lines, open, setOpen,
      add: (h, v, q = 1) => { setLines((ls) => ls.some((l) => same(l, h, v)) ? ls.map((l) => same(l, h, v) ? { ...l, qty: Math.min(99, l.qty + q) } : l) : [...ls, { handle: h, variantId: v, qty: q }]); setOpen(true); },
      setQty: (h, v, q) => setLines((ls) => q <= 0 ? ls.filter((l) => !same(l, h, v)) : ls.map((l) => same(l, h, v) ? { ...l, qty: Math.min(99, q) } : l)),
      remove: (h, v) => setLines((ls) => ls.filter((l) => !same(l, h, v))),
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: lines.reduce((s, l) => s + (getProduct(l.handle)?.price ?? 0) * l.qty, 0),
    };
  }, [lines, open]);
  return <C.Provider value={api}>{children}</C.Provider>;
}
export const useCart = () => { const c = useContext(C); if (!c) throw new Error("CartProvider missing"); return c; };
