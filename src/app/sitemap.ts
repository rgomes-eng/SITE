import { MetadataRoute } from 'next'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rgomesengenharia.com').replace(/\/+$/, '')

export default function sitemap(): MetadataRoute.Sitemap {
  const currentDate = new Date()

  const routes: Array<{
    path: string
    changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
    priority: number
  }> = [
    { path: '', changeFrequency: 'daily', priority: 1.0 },
    { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/servicos/construcao', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos/reformas', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos/manutencoes', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos/gestao-projetos', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos/tecnologia', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/servicos/quick-services', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/projects', changeFrequency: 'weekly', priority: 0.9 },
    { path: '/projects/edificacao-residencial', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/projects/reforma-corporativa', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/projects/infraestrutura-industrial', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/projects/condominio-residencial', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/projects/manutencao-predial', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/projects/centro-comercial', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/trabalhe-conosco', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/contato', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/politica-de-privacidade', changeFrequency: 'yearly', priority: 0.3 },
    { path: '/termos-de-uso', changeFrequency: 'yearly', priority: 0.3 },
  ]

  return routes.map((route) => ({
    url: `${SITE_URL}${route.path || '/'}`,
    lastModified: currentDate,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))
}
