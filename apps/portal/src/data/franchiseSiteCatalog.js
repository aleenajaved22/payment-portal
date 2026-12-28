import { companyBySite, siteFilterOptions } from './mockReports';

const PORTAL_KFC_SITES = siteFilterOptions.filter((option) => option !== 'All properties');

/** Franchise units selectable in Add/Edit User — CBX Figma + portal KFC scope. */
export const FRANCHISE_OPTIONS = [
  '#1012 - Wichita, KS',
  '#342 - Manchester, NH',
  '#884 - Omaha, NE',
  '#1205 - Austin, TX',
  'KBP Brands',
  'FilterGo Partners',
];

/** Sites available per franchise (union when multiple franchises are selected). */
export const SITES_BY_FRANCHISE = {
  '#1012 - Wichita, KS': ['Milwaukee tools', 'Zorinski Lake', 'Cosmic Munchies'],
  '#342 - Manchester, NH': [
    'Interstellar Eats',
    'Celestial Cuisine',
    'Astral Delights',
    'Universal Bites',
  ],
  '#884 - Omaha, NE': ['KFC Owen Tech', 'KFC Fremont'],
  '#1205 - Austin, TX': ['KFC Lakeview'],
  'KBP Brands': [...PORTAL_KFC_SITES],
  'FilterGo Partners': [
    'Milwaukee tools',
    'Zorinski Lake',
    'Cosmic Munchies',
    'Interstellar Eats',
    'Celestial Cuisine',
    'Astral Delights',
    'Universal Bites',
  ],
};

/** Operating company of each property — sits between franchise and property. */
const COMPANY_BY_SITE = {
  ...companyBySite,
  'Milwaukee tools': 'Prairie Dining Group',
  'Zorinski Lake': 'Prairie Dining Group',
  'Cosmic Munchies': 'Cosmic Foods LLC',
  'Interstellar Eats': 'Granite State Eats',
  'Celestial Cuisine': 'Granite State Eats',
  'Astral Delights': 'Astral Hospitality',
  'Universal Bites': 'Astral Hospitality',
};

export const ALL_FRANCHISES_FILTER = 'All franchises';

export const userFranchiseFilterOptions = [ALL_FRANCHISES_FILTER, ...FRANCHISE_OPTIONS];

/** Toolbar property filter — scoped to selected franchise(s) when any are chosen. */
export function getUserSiteFilterOptions(franchiseFilter) {
  const allSitesLabel = 'All properties';
  let franchises = FRANCHISE_OPTIONS;
  if (Array.isArray(franchiseFilter)) {
    if (franchiseFilter.length > 0) franchises = franchiseFilter;
  } else if (franchiseFilter && franchiseFilter !== ALL_FRANCHISES_FILTER) {
    franchises = [franchiseFilter];
  }
  return [allSitesLabel, ...getSitesForFranchises(franchises)];
}

export function getSitesForFranchises(franchiseNames) {
  const selected = franchiseNames ?? [];
  if (selected.length === 0) return [];

  const seen = new Set();
  const sites = [];
  for (const franchise of selected) {
    const list = SITES_BY_FRANCHISE[franchise] ?? [];
    for (const site of list) {
      if (!seen.has(site)) {
        seen.add(site);
        sites.push(site);
      }
    }
  }
  return sites.sort((a, b) => a.localeCompare(b));
}

export function getCompaniesForSites(sites) {
  const companies = new Set((sites ?? []).map((site) => COMPANY_BY_SITE[site]).filter(Boolean));
  return [...companies].sort((a, b) => a.localeCompare(b));
}

export function getCompaniesForFranchises(franchiseNames) {
  return getCompaniesForSites(getSitesForFranchises(franchiseNames));
}

/** Properties of the selected companies, limited to the selected franchises. */
export function getSitesForCompanies(franchiseNames, companyNames) {
  const selected = companyNames ?? [];
  return getSitesForFranchises(franchiseNames).filter((site) => selected.includes(COMPANY_BY_SITE[site]));
}

/** Figma Edit User (266:945) — reference selection for demos. */
export const FIGMA_EDIT_USER_ASSOCIATIONS = {
  franchises: ['#1012 - Wichita, KS', '#342 - Manchester, NH'],
  sites: [
    'Milwaukee tools',
    'Zorinski Lake',
    'Cosmic Munchies',
    'Interstellar Eats',
    'Celestial Cuisine',
    'Astral Delights',
    'Universal Bites',
  ],
};
