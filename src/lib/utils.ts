import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/Logomarca -Transparente-zoom.png': '/logo-rgomes.webp',
  '/backgrounds/BIM_OFFICE_BG.png': '/backgrounds/bim-office.webp',
  '/backgrounds/BIM_Office.png': '/backgrounds/bim-office.webp',
  '/illustrations/BIM_Office.png': '/backgrounds/bim-office.webp',
  '/illustrations/CampoObrasPagInicial.png': '/illustrations/campo-obras.webp',
  '/illustrations/Campo_de_Obra.png': '/illustrations/campo-obras.webp',
  '/illustrations/Secretária.png': '/illustrations/secretaria.webp',
  '/illustrations/SITE_Residencial3_16x9.png': '/illustrations/residencial-destaque.webp',
  '/illustrations/SITE_Residencial4.png': '/illustrations/residencial-detalhe.webp',
  '/illustrations/[Projetos]Reforma Corporativa.png': '/illustrations/reforma-corporativa.webp',
  '/illustrations/Reforma_Fachada.png': '/illustrations/reforma-fachada.webp',
  '/SITE_ReformaFachada.png': '/illustrations/reforma-fachada.webp',
  '/illustrations/SITE_Tecnologia_Infra.png': '/illustrations/tecnologia-infra.webp',
  '/illustrations/HomeNight.png': '/illustrations/home-night.webp',
  '/illustrations/SITE_Gestão2.png': '/illustrations/gestao-projetos.webp',
  '/illustrations/SITE_OBRAGRANDE2.png': '/illustrations/obra-grande.webp',
  '/illustrations/SITE_ManutençãoShopping.png': '/illustrations/manutencao-shopping.webp',
  '/illustrations/SITE_Manutenção.png': '/illustrations/manutencao-shopping.webp',
  '/illustrations/MeetingRoom.png': '/illustrations/meeting-room.webp',
  '/illustrations/BIM_CPU.png': '/illustrations/bim-cpu.webp',
  '/illustrations/Obra.png': '/illustrations/obra-industrial.webp',
  '/illustrations/[Quick]Revisão_Elétrica.png': '/illustrations/quick-eletrica.webp',
  '/illustrations/[Quick]_Forro de Gesso e Drywall.png': '/illustrations/quick-drywall.webp',
  '/illustrations/[Quick]_Vidros e esquadrias.png': '/illustrations/quick-vidros.webp',
  '/illustrations/[Quick]_Serviços de acabamento.png': '/illustrations/quick-acabamentos.webp',
  '/illustrations/{Quick]PinturaGeral.png': '/illustrations/quick-pintura.webp',
  '/illustrations/[Quick]Instalações Hidro.jpg': '/illustrations/quick-hidraulica.webp',
}

/** Maps legacy public asset paths (e.g., from Supabase records) to optimized WebP paths. */
export function normalizeAssetUrl(url: string | null | undefined): string | null {
  if (!url) return null
  return LEGACY_ASSET_MAP[url] ?? url
}
