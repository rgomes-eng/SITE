export const IMAGES = {
  // Background Images
  backgrounds: {
    bimOffice: '/backgrounds/bim-office.webp',
    hero: '/backgrounds/bim-office.webp',
  },

  // Illustrations
  illustrations: {
    // Projects
    residential: '/illustrations/residencial-destaque.webp',
    reformaCorporativa: '/illustrations/reforma-corporativa.webp',
    reformaFachada: '/illustrations/reforma-fachada.webp',
    tecnologiaInfra: '/illustrations/tecnologia-infra.webp',
    homeNight: '/illustrations/home-night.webp',
    gestao2: '/illustrations/gestao-projetos.webp',
    campoObras: '/illustrations/campo-obras.webp',

    // Quick Services
    revisaoEletrica: '/illustrations/quick-eletrica.webp',
    forroGesso: '/illustrations/quick-drywall.webp',
    vidrosEsquadrias: '/illustrations/quick-vidros.webp',
    servicosAcabamento: '/illustrations/quick-acabamentos.webp',
    pinturaGeral: '/illustrations/quick-pintura.webp',
    instalacoesHidro: '/illustrations/quick-hidraulica.webp',

    // Other
    secretaria: '/illustrations/secretaria.webp',
    projects: '/illustrations/projects.svg',
  },
} as const

// Helper function
export const getImage = (category: keyof typeof IMAGES, key: string): string => {
  const images = IMAGES[category]
  if (key in images) {
    return images[key as keyof typeof images]
  }
  return IMAGES.illustrations.projects // fallback
}
