import config from '../business.json';
import type { Resource } from './resources';

/** Configuração do negócio (src/business.json): segmento, módulos, textos e contato. */
export interface BusinessConfig {
  version: 1;
  segment: string;
  name: string;
  catalog: { title: string; singular: string; itemKind: 'produto' | 'servico' };
  modules: string[];
  planned: Array<{ id: string; name: string; stage: string }>;
  home: { headline: string; subheadline: string; cta: string };
  contact: { whatsapp: string; phone: string; email: string; address: string; hours: string };
  whatsappMessage: string;
  resources: Resource[];
  adminPages: Array<{ path: string; title: string }>;
  agenda: { abre: string; fecha: string; duracaoMin: number; dias: number[] };
  /** Campanha aplicada pela Central de Marketing (operação set_campaign). */
  campanha?: { titulo: string; texto: string; item?: string; ate?: string } | null;
}

export const business = config as BusinessConfig;
export const hasModule = (id: string) => business.modules.includes(id);

/** Campanha em vigor hoje (a data "ate" vale até o fim daquele dia, no horário local). */
export function activeCampaign(now = new Date()): BusinessConfig['campanha'] {
  const c = business.campanha;
  if (!c || !hasModule('campanhas')) return null;
  if (c.ate) {
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (today > c.ate) return null;
  }
  return c;
}
