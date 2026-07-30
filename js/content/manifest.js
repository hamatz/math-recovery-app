import { contentCatalogSnapshot } from './catalog.js';

export function listContentPacks() {
  return contentCatalogSnapshot();
}
