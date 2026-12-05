import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useState } from 'react';
const CartContext = createContext(null);
/** Preço que vale: o promocional, se for menor. */
export const priceOf = (i) => i.preco_promocional !== null && i.preco !== null && i.preco_promocional < i.preco
    ? i.preco_promocional
    : i.preco;
/** Carrinho só na memória desta visita (sem cookies nem armazenamento). */
export function CartProvider({ children }) {
    const [lines, setLines] = useState([]);
    const value = useMemo(() => {
        const count = lines.reduce((s, l) => s + l.quantidade, 0);
        const total = lines.reduce((s, l) => s + (priceOf(l.item) ?? 0) * l.quantidade, 0);
        return {
            lines,
            count,
            total,
            add: (item) => setLines((ls) => ls.some((l) => l.item.id === item.id)
                ? ls.map((l) => (l.item.id === item.id ? { ...l, quantidade: l.quantidade + 1 } : l))
                : [...ls, { item, quantidade: 1 }]),
            setQty: (itemId, qty) => setLines((ls) => qty <= 0
                ? ls.filter((l) => l.item.id !== itemId)
                : ls.map((l) => (l.item.id === itemId ? { ...l, quantidade: qty } : l))),
            clear: () => setLines([]),
        };
    }, [lines]);
    return _jsx(CartContext.Provider, { value: value, children: children });
}
export function useCart() {
    const v = useContext(CartContext);
    if (!v)
        throw new Error('useCart fora de CartProvider');
    return v;
}
//# sourceMappingURL=cart.js.map