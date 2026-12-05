import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Item } from './catalog';

export interface CartLine {
  item: Item;
  quantidade: number;
}

interface CartValue {
  lines: CartLine[];
  count: number;
  total: number;
  add: (item: Item) => void;
  setQty: (itemId: string, qty: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

/** Preço que vale: o promocional, se for menor. */
export const priceOf = (i: Item) =>
  i.preco_promocional !== null && i.preco !== null && i.preco_promocional < i.preco
    ? i.preco_promocional
    : i.preco;

/** Carrinho só na memória desta visita (sem cookies nem armazenamento). */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const value = useMemo<CartValue>(() => {
    const count = lines.reduce((s, l) => s + l.quantidade, 0);
    const total = lines.reduce((s, l) => s + (priceOf(l.item) ?? 0) * l.quantidade, 0);
    return {
      lines,
      count,
      total,
      add: (item) =>
        setLines((ls) =>
          ls.some((l) => l.item.id === item.id)
            ? ls.map((l) => (l.item.id === item.id ? { ...l, quantidade: l.quantidade + 1 } : l))
            : [...ls, { item, quantidade: 1 }],
        ),
      setQty: (itemId, qty) =>
        setLines((ls) =>
          qty <= 0
            ? ls.filter((l) => l.item.id !== itemId)
            : ls.map((l) => (l.item.id === itemId ? { ...l, quantidade: qty } : l)),
        ),
      clear: () => setLines([]),
    };
  }, [lines]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const v = useContext(CartContext);
  if (!v) throw new Error('useCart fora de CartProvider');
  return v;
}
