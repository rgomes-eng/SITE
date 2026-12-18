/**
 * Configuration file for all project paths and image directories
 * Centralized path management to avoid hardcoded values
 */

export const PATHS = {
  // App routes
  HOME: '/',
  ABOUT: '/sobre',
  CONTACT: '/contato',
  PROJECTS: '/projects',
  SERVICES: '/servicos',
  WORK_WITH_US: '/trabalhe-conosco',
  QUICK_SERVICES: '/servicos/quick-services',

  // Dynamic routes
  PROJECT_DETAIL: (slug: string) => `/projects/${slug}`,
  SERVICE_DETAIL: (slug: string) => `/servicos/${slug}`,
} as const

export const IMAGE_PATHS = {
  // Background images
  BACKGROUNDS: {
    BIM_OFFICE: '/backgrounds/bim-office.webp',
    HERO: '/backgrounds/bim-office.webp',
    CONTACT: '/illustrations/secretaria.webp',
  },
  
  // Illustrations
  ILLUSTRATIONS: {
    CAMPO_OBRAS: '/illustrations/campo-obras.webp',
    SECRETARIA: '/illustrations/secretaria.webp',
    OBRA_GRANDE: '/illustrations/obra-grande.webp',
    RESIDENTIAL: '/illustrations/residencial-destaque.webp',
    REFORMA_CORPORATIVA: '/illustrations/reforma-corporativa.webp',
    TECNOLOGIA_INFRA: '/illustrations/tecnologia-infra.webp',
    REFORMA_FACHADA: '/illustrations/reforma-fachada.webp',
    MANUTENCAO_SHOPPING: '/illustrations/manutencao-shopping.webp',
    HOME_NIGHT: '/illustrations/home-night.webp',
    PROJECTS_DEFAULT: '/illustrations/projects.svg',
  },
  
  // Icons and assets
  ICONS: {
    LOGO: '/logo-rgomes.webp',
    FAVICON: '/favicon.ico',
  },
} as const

export const SOCIAL_LINKS = {
  WHATSAPP: 'https://wa.me/5592981242509',
  INSTAGRAM: 'https://instagram.com/rgomes.engenharia',
  FACEBOOK: 'https://facebook.com/engenhariargomes',
} as const

export const CONTACT_INFO = {
  PHONE: '(92) 98124-2509',
  PHONE_FULL: '+5592981242509',
  EMAIL_1: 'contato@rgomesengenharia.com',
  EMAIL_2: 'engenhariargomes@gmail.com',
  LOCATION: 'Manaus, Amazonas',
} as const

export const API_ENDPOINTS = {
  CONTACTS: '/api/contacts',
  WORK_WITH_US: '/api/work-with-us',
} as const
