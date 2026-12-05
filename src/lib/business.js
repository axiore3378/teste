import config from '../business.json';
export const business = config;
export const hasModule = (id) => business.modules.includes(id);
/** Campanha em vigor hoje (a data "ate" vale até o fim daquele dia, no horário local). */
export function activeCampaign(now = new Date()) {
    const c = business.campanha;
    if (!c || !hasModule('campanhas'))
        return null;
    if (c.ate) {
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        if (today > c.ate)
            return null;
    }
    return c;
}
//# sourceMappingURL=business.js.map