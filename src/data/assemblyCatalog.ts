import catalogData from './assemblyCatalog.json'

export type StepId =
  | 'brackets'
  | 'bracket-insert'
  | 'junction-boxes'
  | 'ground'
  | 'plaster-rings'
  | 'fitting-type'
  | 'wiring-device'
  | 'ground-orientation'

export interface ProductVariation {
  code: string
  label: string
  /** Distinct image for this variation */
  image: string
}

export interface AssemblyProduct {
  id: string
  sku: string
  name: string
  description: string
  price: number
  image: string
  productUrl: string
  stepId: StepId
  /** Only applies to 'brackets': determines if 'bracket-insert' tab unlocks */
  requiresInsert?: boolean
  outOfStock?: boolean
  /** Optional variations such as A/B/C placement or UP/DOWN orientation */
  variationLabel?: string
  variationNote?: string
  variations?: ProductVariation[]
}

export interface StepDefinition {
  id: StepId
  label: string
  shortLabel: string
  subtitle?: string
  zIndex: number
  /** Visual placement hint for layered preview (until transparent PNG/WebP assets are uploaded) */
  layerStyle: {
    widthPercent: number
    topPercent: number
    leftPercent: number
  }
}

export interface AssemblyCatalogSchema {
  steps: StepDefinition[]
  productsByStep: Record<StepId, AssemblyProduct[]>
}

const typedCatalog = catalogData as AssemblyCatalogSchema

export const ASSEMBLY_STEPS: StepDefinition[] = typedCatalog.steps

function withBaseUrl(path: string): string {
  if (path.startsWith('/')) {
    return `${import.meta.env.BASE_URL}${path.slice(1)}`
  }
  return path
}

export function getProductsForStep(stepId: StepId): AssemblyProduct[] {
  const list = typedCatalog.productsByStep[stepId] ?? []
  return list.map((product) => ({
    ...product,
    image: withBaseUrl(product.image),
    variations: product.variations?.map((v) => ({
      ...v,
      image: withBaseUrl(v.image),
    })),
  }))
}
