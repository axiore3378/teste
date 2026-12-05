import { jsx as _jsx, Fragment as _Fragment } from "react/jsx-runtime";
import brand from '../brand.json';
/** Marca do negócio: o logotipo, se houver; senão, o nome. Vem de src/brand.json. */
export function BrandMark({ name }) {
    if (brand.logo) {
        return (_jsx("img", { src: brand.logo, alt: name, className: "block h-9 w-auto max-w-[200px] object-contain" }));
    }
    return _jsx(_Fragment, { children: name });
}
//# sourceMappingURL=BrandMark.js.map