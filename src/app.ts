import { business } from './lib/business';
import type { Resource } from './lib/resources';

/** Usado pela área do negócio (login e cadastros do system-base). */
export const app: { name: string; resources: Resource[] } = {
  name: business.name,
  resources: business.resources,
};
