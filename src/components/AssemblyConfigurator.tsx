import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { RollingNumber } from './RollingNumber'
import {
  ASSEMBLY_STEPS,
  getProductsForStep,
  type AssemblyProduct,
  type StepId,
} from '../data/assemblyCatalog'

interface SelectedEntry {
  product: AssemblyProduct
  variationCode?: string
}

type SelectionsMap = Partial<Record<StepId, SelectedEntry>>

interface PersistedState {
  activeStep: StepId
  selections: SelectionsMap
  quantity: number
}

const STORAGE_KEY = 'fde_assembly_configurator_v1'

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { activeStep: 'brackets', selections: {}, quantity: 1 }
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    return {
      activeStep: parsed.activeStep ?? 'brackets',
      selections: parsed.selections ?? {},
      quantity: typeof parsed.quantity === 'number' && parsed.quantity >= 1 ? parsed.quantity : 1,
    }
  } catch {
    return { activeStep: 'brackets', selections: {}, quantity: 1 }
  }
}

interface AssemblyConfiguratorProps {
  onAddToCart: (qty: number, catalogNumber: string, unitCost: number) => void
}

const PAGE_SIZE = 40

export function AssemblyConfigurator({ onAddToCart }: AssemblyConfiguratorProps) {
  const [initial] = useState<PersistedState>(() => loadPersistedState())
  const [activeStep, setActiveStep] = useState<StepId>(initial.activeStep)
  const [indicatorStep, setIndicatorStep] = useState<StepId>(initial.activeStep)
  const [selections, setSelections] = useState<SelectionsMap>(initial.selections)
  const [pricedSelections, setPricedSelections] = useState<SelectionsMap>(initial.selections)
  const [viewerAnimKey, setViewerAnimKey] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)
  const [quantity, setQuantity] = useState(initial.quantity)
  const [addedBanner, setAddedBanner] = useState<string | null>(null)
  const [copiedSku, setCopiedSku] = useState(false)
  const [variationFlash, setVariationFlash] = useState(false)
  const [editingQty, setEditingQty] = useState(false)
  const [qtyDropdownOpen, setQtyDropdownOpen] = useState(false)
  const [mobileBreakdownOpen, setMobileBreakdownOpen] = useState(false)
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward')
  const prevStepIdxRef = useRef<number>(
    ASSEMBLY_STEPS.findIndex((s) => s.id === initial.activeStep)
  )
  const transitionTimersRef = useRef<number[]>([])

  const clearTransitionTimers = () => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id)
    }
    transitionTimersRef.current = []
  }

  useEffect(() => clearTransitionTimers, [])

  // Squishy sliding indicator state for the 8 step tabs
  const tabListRef = useRef<HTMLDivElement | null>(null)
  const tabRefs = useRef<Partial<Record<StepId, HTMLButtonElement | null>>>({})
  const prevTabRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null)
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number
    top: number
    width: number
    height: number
    squish: boolean
    ready: boolean
  }>({ left: 0, top: 0, width: 0, height: 0, squish: false, ready: false })

  useEffect(() => {
    try {
      const payload: PersistedState = { activeStep, selections, quantity }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota errors
    }
  }, [activeStep, selections, quantity])

  // Track step direction for product list slide-and-fade animation
  useEffect(() => {
    const nextIdx = ASSEMBLY_STEPS.findIndex((s) => s.id === activeStep)
    if (nextIdx !== prevStepIdxRef.current) {
      setSlideDirection(nextIdx > prevStepIdxRef.current ? 'forward' : 'backward')
      prevStepIdxRef.current = nextIdx
    }
  }, [activeStep])

  // Animate the single moving orange box with leading-edge stretch (squishy effect)
  useLayoutEffect(() => {
    const activeEl = tabRefs.current[indicatorStep]
    if (!activeEl) return

    const nextRect = {
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
    }

    // Keep active tab visible on mobile horizontal scroll
    activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })

    const prevRect = prevTabRectRef.current
    if (!prevRect) {
      prevTabRectRef.current = nextRect
      setIndicatorStyle({ ...nextRect, squish: false, ready: true })
      return
    }

    if (
      prevRect.left === nextRect.left &&
      prevRect.top === nextRect.top &&
      prevRect.width === nextRect.width
    ) {
      return
    }

    // Phase 1: Front edge moves faster than the back edge (stretch + slight vertical squash)
    const movingRight = nextRect.left >= prevRect.left
    const stretchLeft = movingRight ? prevRect.left : nextRect.left
    const stretchRight = movingRight
      ? nextRect.left + nextRect.width
      : prevRect.left + prevRect.width
    const stretchWidth = Math.max(nextRect.width, stretchRight - stretchLeft)

    setIndicatorStyle({
      left: stretchLeft,
      top: nextRect.top,
      width: stretchWidth,
      height: nextRect.height,
      squish: true,
      ready: true,
    })

    // Phase 2: Back edge catches up and settles with a gentle spring
    const timer = window.setTimeout(() => {
      prevTabRectRef.current = nextRect
      setIndicatorStyle({
        ...nextRect,
        squish: false,
        ready: true,
      })
    }, 180)

    return () => window.clearTimeout(timer)
  }, [indicatorStep])

  // Keep indicator aligned on viewport resize
  useEffect(() => {
    const handleResize = () => {
      const activeEl = tabRefs.current[indicatorStep]
      if (!activeEl) return
      const rect = {
        left: activeEl.offsetLeft,
        top: activeEl.offsetTop,
        width: activeEl.offsetWidth,
        height: activeEl.offsetHeight,
      }
      prevTabRectRef.current = rect
      setIndicatorStyle({ ...rect, squish: false, ready: true })
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [indicatorStep])

  const bracketRequiresInsert = selections.brackets?.product.requiresInsert ?? null

  // Determine which steps are applicable & unlocked based on current selections
  const stepStates = useMemo(() => {
    const states: Record<
      StepId,
      { enabled: boolean; skipped: boolean; completed: boolean }
    > = {
      brackets: { enabled: true, skipped: false, completed: Boolean(selections.brackets) },
      'bracket-insert': { enabled: false, skipped: false, completed: false },
      'junction-boxes': { enabled: false, skipped: false, completed: false },
      ground: { enabled: false, skipped: false, completed: false },
      'plaster-rings': { enabled: false, skipped: false, completed: false },
      'fitting-type': { enabled: false, skipped: false, completed: false },
      'wiring-device': { enabled: false, skipped: false, completed: false },
      'ground-orientation': { enabled: false, skipped: false, completed: false },
    }

    // Step 1: brackets
    if (!selections.brackets) return states

    // Step 2: bracket-insert (only enabled if selected bracket requiresInsert)
    if (bracketRequiresInsert === false) {
      states['bracket-insert'] = { enabled: false, skipped: true, completed: false }
      states['junction-boxes'].enabled = true
    } else {
      states['bracket-insert'] = {
        enabled: true,
        skipped: false,
        completed: Boolean(selections['bracket-insert']),
      }
      if (selections['bracket-insert']) {
        states['junction-boxes'].enabled = true
      }
    }

    // Steps 3..8 sequential unlocking
    const linearSteps: StepId[] = [
      'junction-boxes',
      'ground',
      'plaster-rings',
      'fitting-type',
      'wiring-device',
      'ground-orientation',
    ]

    for (let i = 0; i < linearSteps.length; i++) {
      const id = linearSteps[i]
      const sel = selections[id]
      const needsVariation = Boolean(sel?.product.variations?.length)
      const isSelected = Boolean(sel && (!needsVariation || sel.variationCode))
      states[id].completed = isSelected
      if (states[id].enabled && isSelected && i + 1 < linearSteps.length) {
        states[linearSteps[i + 1]].enabled = true
      }
    }

    return states
  }, [selections, bracketRequiresInsert])

  const activeStepDef = useMemo(
    () => ASSEMBLY_STEPS.find((s) => s.id === activeStep)!,
    [activeStep]
  )

  const allStepProducts = useMemo(
    () => getProductsForStep(activeStep),
    [activeStep]
  )

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return allStepProducts
    return allStepProducts.filter(
      (p) =>
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    )
  }, [allStepProducts, searchQuery])

  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  )

  // Ordered BOM entries (driven by pricedSelections so prices/BOM update in step 4)
  const bomEntries = useMemo(() => {
    const items: { step: (typeof ASSEMBLY_STEPS)[number]; entry: SelectedEntry }[] = []
    for (const step of ASSEMBLY_STEPS) {
      const entry = pricedSelections[step.id]
      if (entry) {
        items.push({ step, entry })
      }
    }
    return items
  }, [pricedSelections])

  // Dynamic Catalog Number (e.g., SB40-INS40-52171-S-PTSO12GN-41075-38AST-A-TR15W-UP)
  const catalogNumber = useMemo(() => {
    if (bomEntries.length === 0) return 'Select a bracket to begin'
    return bomEntries
      .map(({ entry }) =>
        entry.variationCode
          ? `${entry.product.sku}-${entry.variationCode}`
          : entry.product.sku
      )
      .join('-')
  }, [bomEntries])

  const unitCost = useMemo(
    () => bomEntries.reduce((sum, { entry }) => sum + entry.product.price, 0),
    [bomEntries]
  )

  const laborCost = useMemo(
    () => Number((bomEntries.length * 0.5).toFixed(2)),
    [bomEntries]
  )

  const totalPerUnit = unitCost + laborCost

  const nextEnabledStep = useMemo(() => {
    const currentIdx = ASSEMBLY_STEPS.findIndex((s) => s.id === activeStep)
    for (let i = currentIdx + 1; i < ASSEMBLY_STEPS.length; i++) {
      const id = ASSEMBLY_STEPS[i].id
      if (stepStates[id].enabled) return id
    }
    return null
  }, [activeStep, stepStates])

  const handleTabSelect = (stepId: StepId) => {
    if (!stepStates[stepId].enabled) return
    clearTransitionTimers()
    setIndicatorStep(stepId)
    setActiveStep(stepId)
    setSearchQuery('')
    setVisibleCount(PAGE_SIZE)
  }

  const handleSelectProduct = (product: AssemblyProduct) => {
    if (product.outOfStock) return
    clearTransitionTimers()
    const stepIdx = ASSEMBLY_STEPS.findIndex((s) => s.id === product.stepId)

    const nextSelections: SelectionsMap = { ...selections }
    // Do not pre-select a variation; user must tap a variation if product has variations
    nextSelections[product.stepId] = {
      product,
      variationCode: undefined,
    }
    // Reset all downstream steps (stepIdx + 1 .. end) when an earlier step changes
    for (let i = stepIdx + 1; i < ASSEMBLY_STEPS.length; i++) {
      delete nextSelections[ASSEMBLY_STEPS[i].id]
    }

    // Update viewer, preview, SKU, and costs immediately; user clicks Continue Build to advance
    setSelections(nextSelections)
    setPricedSelections(nextSelections)
    setViewerAnimKey((k) => k + 1)
    setAddedBanner(null)

    if (product.variations && product.variations.length > 0) {
      setVariationFlash(false)
      const tDelay = window.setTimeout(() => {
        setVariationFlash(true)
      }, 300)
      const tClear = window.setTimeout(() => {
        setVariationFlash(false)
      }, 1450)
      transitionTimersRef.current = [tDelay, tClear]
    }
  }

  const handleSelectVariation = (stepId: StepId, variationCode: string) => {
    const current = selections[stepId]
    if (!current) return

    const nextSelections: SelectionsMap = {
      ...selections,
      [stepId]: {
        ...current,
        variationCode,
      },
    }

    // Update viewer, preview, and SKU immediately; user clicks Continue Build to advance
    setSelections(nextSelections)
    setPricedSelections(nextSelections)
    setViewerAnimKey((k) => k + 1)
  }

  const handleRemoveStep = (stepId: StepId) => {
    clearTransitionTimers()
    const idx = ASSEMBLY_STEPS.findIndex((s) => s.id === stepId)
    const next: SelectionsMap = { ...selections }
    for (let i = idx; i < ASSEMBLY_STEPS.length; i++) {
      delete next[ASSEMBLY_STEPS[i].id]
    }
    setSelections(next)
    setPricedSelections(next)
    if (idx > 0) {
      const target = stepStates[stepId].enabled ? stepId : 'brackets'
      setIndicatorStep(target)
      setActiveStep(target)
    }
  }

  const handleContinueBuild = () => {
    if (!nextEnabledStep) return
    clearTransitionTimers()
    const target = nextEnabledStep
    setIndicatorStep(target)
    const t = window.setTimeout(() => {
      setActiveStep(target)
      setSearchQuery('')
      setVisibleCount(PAGE_SIZE)
    }, 240)
    transitionTimersRef.current = [t]
  }

  const handleAddToCart = () => {
    if (bomEntries.length === 0) return
    const validQty = Math.max(1, quantity)
    onAddToCart(validQty, catalogNumber, totalPerUnit)
    setAddedBanner(
      `Added ${validQty} × ${catalogNumber} ($${(totalPerUnit * validQty).toFixed(2)}) to cart.`
    )
  }

  const handleCopyCatalog = () => {
    if (bomEntries.length === 0) return
    navigator.clipboard?.writeText(catalogNumber)
    setCopiedSku(true)
    setTimeout(() => setCopiedSku(false), 1500)
  }

  const currentSelection = selections[activeStep]

  const renderProductList = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      <div className="relative mb-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setVisibleCount(PAGE_SIZE)
          }}
          placeholder={`Search ${allStepProducts.length} ${activeStepDef.shortLabel.toLowerCase()} by SKU or name...`}
          className="w-full h-[40px] pl-9 pr-3 text-[13px] rounded-lg border border-[#ccc] bg-white text-slate-800 placeholder:text-slate-800/70 focus:outline-none focus:border-[#F5913B]"
        />
        <svg
          className="w-4 h-4 text-slate-800 absolute left-3 top-3 pointer-events-none"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </div>

      <div className="flex items-center justify-between text-[12px] text-slate-800 mb-2">
        <span>
          Showing {displayedProducts.length} of {filteredProducts.length} products
        </span>
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-[#F5913B] hover:underline cursor-pointer bg-transparent border-0 p-0 text-[12px]"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Product Rows */}
      <div
        key={activeStep}
        className={`overflow-y-auto border border-[#e5e7eb] rounded-lg divide-y divide-[#f1f5f9] bg-white ${
          slideDirection === 'forward'
            ? 'animate-catalog-forward'
            : 'animate-catalog-backward'
        } ${isMobile ? 'flex-1' : 'h-[320px]'}`}
      >
        {displayedProducts.length === 0 ? (
          <div className="p-6 text-center text-[13px] text-slate-500">
            No matching products found for "{searchQuery}".
          </div>
        ) : (
          displayedProducts.map((product) => {
            const isSelected = currentSelection?.product.id === product.id
            const isOutOfStock = Boolean(product.outOfStock)
            return (
              <div
                key={product.id}
                role="button"
                tabIndex={isOutOfStock ? -1 : 0}
                aria-disabled={isOutOfStock}
                onClick={() => {
                  if (isOutOfStock) return
                  handleSelectProduct(product)
                  if (isMobile) {
                    setMobileSheetOpen(false)
                  }
                }}
                onKeyDown={(e) => {
                  if (isOutOfStock) return
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleSelectProduct(product)
                    if (isMobile) {
                      setMobileSheetOpen(false)
                    }
                  }
                }}
                className={`w-full text-left p-2.5 flex items-center gap-3 transition-colors ${
                  isOutOfStock
                    ? 'bg-slate-100 opacity-80 cursor-not-allowed'
                    : isSelected
                    ? 'bg-[#fff6ee] ring-1 ring-inset ring-[#F5913B] cursor-pointer'
                    : 'bg-white hover:bg-slate-50 cursor-pointer'
                }`}
              >
                <img
                  src={product.image}
                  alt={product.sku}
                  loading="lazy"
                  className="w-11 h-11 rounded border border-slate-200 object-contain bg-white shrink-0 p-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[13px] text-[#333e48]">
                      {product.sku}
                    </span>
                    {isOutOfStock && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">
                        Out of Stock
                      </span>
                    )}
                    {product.stepId === 'brackets' && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                          product.requiresInsert
                            ? 'bg-[#fff3e6] text-[#b45309]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {product.requiresInsert ? 'Uses Insert' : 'No Insert'}
                      </span>
                    )}
                    {product.variations && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eef2f6] text-[#1e3a5f] font-semibold">
                        {product.variations.length} options
                      </span>
                    )}
                  </div>
                  <p className={`text-[12px] truncate m-0 ${isOutOfStock ? 'text-slate-600' : 'text-slate-800'}`}>
                    {product.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-[13px] text-slate-800">
                    ${product.price.toFixed(2)}
                  </span>
                  <a
                    href={product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`View ${product.sku} details`}
                    aria-label={`View ${product.sku} product page`}
                    onClick={(e) => e.stopPropagation()}
                    className="p-1 rounded text-slate-800 hover:text-[#F5913B] hover:bg-slate-100 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                </div>
              </div>
            )
          })
        )}

        {visibleCount < filteredProducts.length && (
          <div className="p-2.5 text-center bg-slate-50">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="text-[12px] font-semibold text-[#F5913B] hover:underline cursor-pointer bg-transparent border-0"
            >
              Load more ({filteredProducts.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <section className="max-w-[1200px] w-full mx-auto px-[15px] py-3 lg:py-6 pb-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h1 className="font-['Montserrat'] text-[20px] lg:text-[24px] font-bold text-[#333e48] m-0">
            Prefab Assembly Configurator
          </h1>
          <p className="text-[13px] text-slate-800 m-0">
            Build your custom electrical assembly step by step. Start by selecting a bracket.
          </p>
        </div>

        {bomEntries.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearTransitionTimers()
              setSelections({})
              setPricedSelections({})
              setIndicatorStep('brackets')
              setActiveStep('brackets')
              setAddedBanner(null)
            }}
            className="self-start sm:self-auto text-[12px] font-semibold text-slate-800 hover:text-red-600 underline cursor-pointer bg-transparent border-0 p-0"
          >
            Reset Assembly
          </button>
        )}
      </div>

      {/* 8 Orange Step Tabs (Always Visible; Horizontal Scroll on Mobile, Grid on Desktop) */}
      <div className="mb-5">
        <div
          ref={tabListRef}
          className="relative flex lg:grid lg:grid-cols-8 gap-1.5 overflow-x-auto pb-2 lg:pb-0 snap-x"
          role="tablist"
          aria-label="Assembly Steps"
        >
          {/* Single Squishy Sliding Active Box */}
          {indicatorStyle.ready && (
            <div
              aria-hidden="true"
              style={{
                left: `${indicatorStyle.left}px`,
                top: `${indicatorStyle.top}px`,
                width: `${indicatorStyle.width}px`,
                height: `${indicatorStyle.height}px`,
                transform: indicatorStyle.squish ? 'scaleY(0.86)' : 'scaleY(1)',
                transitionTimingFunction: indicatorStyle.squish
                  ? 'cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'cubic-bezier(0.34, 1.38, 0.64, 1)',
              }}
              className="absolute z-0 rounded-lg bg-[#F5913B] shadow-sm pointer-events-none transition-all duration-300"
            />
          )}

          {ASSEMBLY_STEPS.map((step, idx) => {
            const state = stepStates[step.id]
            const isActive = indicatorStep === step.id
            const entry = selections[step.id]
            const displaySku = entry
              ? entry.variationCode
                ? `${entry.product.sku}-${entry.variationCode}`
                : entry.product.sku
              : null

            return (
              <button
                key={step.id}
                ref={(el) => {
                  tabRefs.current[step.id] = el
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                disabled={!state.enabled}
                onClick={() => handleTabSelect(step.id)}
                className={`relative z-10 snap-start shrink-0 min-w-fit lg:min-w-0 rounded-lg border px-2 py-1.5 text-left transition-colors duration-200 flex flex-col justify-between min-h-[54px] ${
                  !state.enabled
                    ? 'bg-slate-100 border-slate-300 text-slate-600 cursor-not-allowed'
                    : isActive
                    ? 'bg-transparent border-transparent text-white cursor-pointer'
                    : state.completed
                    ? 'bg-[#fff6ee] border-[#F5913B] text-[#333e48] hover:bg-[#ffedd9] cursor-pointer'
                    : 'bg-white border-[#F5913B] text-[#333e48] hover:bg-[#fff6ee] cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="text-[9px] font-bold uppercase tracking-tight opacity-90 leading-none">
                    Step {idx + 1}
                  </span>
                  {state.skipped && (
                    <span className="text-[8.5px] font-semibold uppercase bg-slate-200 text-slate-700 px-1 rounded leading-tight">
                      N/A
                    </span>
                  )}
                </div>

                <div className="font-['Montserrat'] font-semibold text-[9.5px] xl:text-[10px] leading-[1.15] tracking-[-0.02em] whitespace-nowrap mt-0.5">
                  {step.label}
                </div>

                {displaySku && (
                  <span
                    className={`mt-1 inline-block self-start text-[9.5px] font-bold px-1.5 py-0.5 rounded leading-none ${
                      isActive
                        ? 'bg-white text-[#F5913B]'
                        : 'bg-[#eef2f6] text-[#1e3a5f]'
                    }`}
                  >
                    {displaySku}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Configurator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* LEFT COLUMN (Desktop Search + Part Viewer + Variations) */}
        <div className="lg:col-span-5 space-y-3.5">
          {/* Selected Part Viewer Card */}
          <div className="rounded-xl border border-[#ddd] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5913B]">
                {activeStepDef.label} Viewer
              </span>
              {currentSelection && (
                <button
                  type="button"
                  onClick={() => handleRemoveStep(activeStep)}
                  title="Remove from build"
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-600 hover:text-rose-700 bg-transparent border-0 p-0 cursor-pointer"
                >
                  <span>Remove</span>
                  <span>×</span>
                </button>
              )}
            </div>

            {currentSelection ? (
              <div key={viewerAnimKey} className="flex items-start gap-3 animate-viewer-pop">
                <img
                  src={
                    currentSelection.product.variations?.find(
                      (v) => v.code === currentSelection.variationCode
                    )?.image ?? currentSelection.product.image
                  }
                  alt={currentSelection.product.sku}
                  className="w-20 h-20 rounded-lg border border-slate-200 object-contain bg-white p-1 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[15px] text-[#333e48]">
                      {currentSelection.product.sku}
                      {currentSelection.variationCode
                        ? `-${currentSelection.variationCode}`
                        : ''}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-slate-800 mt-1 mb-0 leading-snug">
                    {currentSelection.product.description}
                  </p>
                  <a
                    href={currentSelection.product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-800 hover:text-[#F5913B] underline mt-1.5 transition-colors"
                  >
                    <span>View product details</span>
                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-[13px] text-slate-800">
                Select a product from{' '}
                <strong className="text-slate-900">{activeStepDef.shortLabel}</strong>{' '}
                to add it to the assembly.
              </div>
            )}

            {/* Variation Selector (A/B/C or UP/DOWN) */}
            {currentSelection?.product.variations && (
              <div
                className={`mt-4 pt-3 border-t border-slate-100 rounded-lg px-2.5 pb-2.5 -mx-2.5 ${
                  variationFlash ? 'animate-variation-attention' : ''
                }`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#333e48] mb-2">
                  {currentSelection.product.variationLabel || 'CHOOSE VARIATION'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {currentSelection.product.variations.map((v) => {
                    const activeVar = currentSelection.variationCode === v.code
                    return (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => handleSelectVariation(activeStep, v.code)}
                        className={`px-4 py-1.5 rounded-md font-bold text-[13px] border transition-colors cursor-pointer ${
                          activeVar
                            ? 'bg-[#1e3a5f] border-[#1e3a5f] text-white shadow-xs'
                            : 'bg-white border-slate-300 text-[#333e48] hover:border-[#1e3a5f]'
                        }`}
                      >
                        {v.label}
                      </button>
                    )
                  })}
                </div>
                {currentSelection.product.variationNote && (
                  <p className="text-[11px] font-semibold text-slate-800 mt-2 mb-0">
                    {currentSelection.product.variationNote}
                  </p>
                )}
              </div>
            )}

            {/* Mobile: Inline Search + Top Quick-Pick Products + Browse All Trigger */}
            <div className="mt-3 pt-3 border-t border-slate-100 lg:hidden space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-bold text-slate-800">
                  {activeStepDef.shortLabel} ({allStepProducts.length} products)
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(true)}
                  className="text-[12px] font-semibold text-[#F5913B] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  Browse all →
                </button>
              </div>

              <div className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                  placeholder={`Search ${allStepProducts.length} ${activeStepDef.shortLabel.toLowerCase()}...`}
                  className="w-full h-[38px] pl-9 pr-3 text-[13px] rounded-lg border border-[#ccc] bg-white text-slate-800 placeholder:text-slate-800/70 focus:outline-none focus:border-[#F5913B]"
                />
                <svg
                  className="w-4 h-4 text-slate-800 absolute left-3 top-2.5 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </div>

              <div className="rounded-lg border border-[#e5e7eb] divide-y divide-[#f1f5f9] bg-white overflow-hidden">
                {filteredProducts.length === 0 ? (
                  <div className="p-4 text-center text-[12px] text-slate-800">
                    No matching products for "{searchQuery}".
                  </div>
                ) : (
                  filteredProducts.slice(0, 4).map((product) => {
                    const isSelected = currentSelection?.product.id === product.id
                    const isOutOfStock = Boolean(product.outOfStock)
                    return (
                      <div
                        key={product.id}
                        role="button"
                        tabIndex={isOutOfStock ? -1 : 0}
                        aria-disabled={isOutOfStock}
                        onClick={() => {
                          if (!isOutOfStock) handleSelectProduct(product)
                        }}
                        onKeyDown={(e) => {
                          if (isOutOfStock) return
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            handleSelectProduct(product)
                          }
                        }}
                        className={`w-full text-left p-2.5 flex items-center gap-2.5 transition-colors ${
                          isOutOfStock
                            ? 'bg-slate-100 opacity-80 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#fff6ee] ring-1 ring-inset ring-[#F5913B] cursor-pointer'
                            : 'bg-white active:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        <img
                          src={product.image}
                          alt={product.sku}
                          loading="lazy"
                          className="w-10 h-10 rounded border border-slate-200 object-contain bg-white shrink-0 p-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-[12.5px] text-slate-800">
                              {product.sku}
                            </span>
                            {isOutOfStock && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-semibold">
                                Out of Stock
                              </span>
                            )}
                            {product.variations && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eef2f6] text-[#1e3a5f] font-semibold">
                                {product.variations.length} options
                              </span>
                            )}
                          </div>
                          <p className="text-[11.5px] text-slate-800 truncate m-0">
                            {product.description}
                          </p>
                        </div>
                        <span className="font-semibold text-[12.5px] text-slate-800 shrink-0">
                          ${product.price.toFixed(2)}
                        </span>
                      </div>
                    )
                  })
                )}
              </div>

              {filteredProducts.length > 4 && (
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(true)}
                  className="w-full py-2 px-3 rounded-lg bg-[#333e48] hover:bg-black text-white font-semibold text-[12.5px] flex items-center justify-center gap-1.5 cursor-pointer border-0"
                >
                  <span>
                    View all {filteredProducts.length} {activeStepDef.shortLabel.toLowerCase()}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Desktop: Inline Searchable 500-Product Catalog */}
          <div className="hidden lg:block rounded-xl border border-[#ddd] bg-[#fafafa] p-3.5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-['Montserrat'] text-[14px] font-semibold text-slate-800 m-0">
                {activeStepDef.shortLabel} Catalog
              </h2>
              <span className="text-[11px] font-semibold text-slate-800">
                {allStepProducts.length} items
              </span>
            </div>
            {renderProductList(false)}
          </div>
        </div>

        {/* RIGHT COLUMN (Center Composite Layered Preview + Catalog # + BOM + Cost/Actions) */}
        <div className="lg:col-span-7 space-y-3.5">
          {/* Layered Composite Assembly Preview */}
          <div className="rounded-xl border border-[#ddd] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                Assembly Preview
              </span>
              <span className="text-[11px] font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">
                {bomEntries.length} {bomEntries.length === 1 ? 'layer' : 'layers'} stacked
              </span>
            </div>

            <div className="relative w-full aspect-[2/1] bg-gradient-to-b from-slate-100 to-slate-200/70 rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center">
              {bomEntries.length === 0 ? (
                <div className="text-center px-6">
                  <div className="text-[14px] font-semibold text-slate-800">
                    No components selected yet
                  </div>
                  <p className="text-[12px] text-slate-800 mt-1 mb-0">
                    Choose a bracket to start stacking assembly layers.
                  </p>
                </div>
              ) : (
                bomEntries.map(({ step, entry }) => {
                  const selectedVar = entry.product.variations?.find(
                    (v) => v.code === entry.variationCode
                  )
                  const layerImage = selectedVar?.image ?? entry.product.image

                  return (
                    <img
                      key={step.id}
                      src={layerImage}
                      alt={`${step.label}: ${entry.product.sku}`}
                      style={{
                        zIndex: step.zIndex,
                        width: `${step.layerStyle.widthPercent}%`,
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute max-h-[82%] object-contain mix-blend-multiply transition-all duration-300 pointer-events-none"
                    />
                  )
                })
              )}
            </div>

            {/* Catalog Number Bar */}
            <div className="relative mt-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 pr-16">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-800 mr-2">
                  SKU:
                </span>
                <span className="font-mono font-bold text-[13px] lg:text-[14px] text-slate-800 break-all">
                  {catalogNumber}
                </span>
              </div>
              {bomEntries.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyCatalog}
                  className="absolute top-1.5 right-2 inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded text-slate-800 hover:text-[#F5913B] hover:bg-slate-200/60 bg-transparent border-0 transition-colors cursor-pointer"
                >
                  {copiedSku ? (
                    <>
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                      </svg>
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Desktop Unit Cost + Labor Cost (Left) & Action Buttons (Right) */}
          <div className="hidden lg:grid grid-cols-12 gap-4 items-start">
            {/* Unit Cost + Labor Cost + Collapsible Quantity Dropdown */}
            <div className="col-span-7 rounded-xl border border-[#ddd] bg-white p-3.5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                    UNIT COST
                  </span>
                  <div className="font-['Montserrat'] text-[22px] font-bold text-slate-800 leading-none">
                    <RollingNumber value={unitCost} />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                    LABOR COST
                  </span>
                  <div className="font-['Montserrat'] text-[16px] font-semibold text-slate-800 leading-none">
                    <RollingNumber value={laborCost} />
                  </div>
                </div>
              </div>

              {/* Collapsible Quantity & Total Dropdown */}
              <div className="mt-2.5 pt-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQtyDropdownOpen((prev) => !prev)}
                  aria-expanded={qtyDropdownOpen}
                  className="w-full flex items-center justify-between text-[12px] py-1 px-1.5 rounded-md hover:bg-slate-50 transition-colors cursor-pointer bg-transparent border-0 text-slate-800"
                >
                  <span className="font-semibold inline-flex items-center gap-1.5">
                    <span>Qty:</span>
                    <RollingNumber value={quantity} prefix="" decimals={0} className="font-bold" />
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-800">
                    <strong className="text-slate-800 font-semibold">
                      <RollingNumber value={totalPerUnit * quantity} />
                    </strong>
                    <span className="text-[10px]">{qtyDropdownOpen ? '▲' : '▼'}</span>
                  </span>
                </button>

                {qtyDropdownOpen && (
                  <div className="mt-2 space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-800">Adjust Quantity</span>
                      {quantity > 1 && (
                        <button
                          type="button"
                          onClick={() => setQuantity(1)}
                          className="font-medium text-slate-800 hover:text-red-600 underline bg-transparent border-0 p-0 cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-8 h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[#333e48] font-bold text-[15px] cursor-pointer"
                      >
                        −
                      </button>
                      {editingQty ? (
                        <input
                          id="desktop-qty"
                          type="number"
                          min={1}
                          autoFocus
                          value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                          onBlur={() => setEditingQty(false)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'Escape') {
                              setEditingQty(false)
                            }
                          }}
                          className="flex-1 min-w-0 h-8 px-2 rounded-md border border-[#F5913B] bg-white text-[13px] font-bold text-center text-[#333e48] outline-none"
                        />
                      ) : (
                        <button
                          id="desktop-qty"
                          type="button"
                          title="Click to type quantity"
                          onClick={() => setEditingQty(true)}
                          className="flex-1 min-w-0 h-8 px-2 rounded-md border border-slate-300 bg-white hover:border-slate-400 text-[13px] font-bold text-center text-[#333e48] flex items-center justify-center cursor-text"
                        >
                          <RollingNumber value={quantity} prefix="" decimals={0} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => q + 1)}
                        className="w-8 h-8 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[#333e48] font-bold text-[15px] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {/* Wholesale Quick-Increment Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {[10, 50, 100, 500].map((inc) => (
                        <button
                          key={inc}
                          type="button"
                          onClick={() => setQuantity((q) => q + inc)}
                          className="flex-1 min-w-[44px] py-1 px-1.5 rounded border border-slate-200 bg-slate-50 hover:border-[#1e3a5f] hover:bg-[#eef2f6] text-[11px] font-semibold text-[#333e48] transition-colors cursor-pointer"
                        >
                          +{inc}
                        </button>
                      ))}
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[12px] text-slate-800">
                      <span>Total ({quantity.toLocaleString()} units)</span>
                      <strong className="text-slate-900 text-[13px]">
                        <RollingNumber value={totalPerUnit * quantity} />
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="col-span-5 space-y-2.5">
              <button
                type="button"
                disabled={bomEntries.length === 0}
                onClick={handleAddToCart}
                className="w-full py-2.5 px-4 rounded-lg bg-[#F5913B] hover:bg-[#e4812b] disabled:bg-slate-200 disabled:text-slate-600 text-white font-semibold text-[13px] uppercase tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed border-0"
              >
                ADD TO CART
              </button>

              <button
                type="button"
                disabled={!nextEnabledStep}
                onClick={handleContinueBuild}
                className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#333e48] text-[#333e48] hover:bg-slate-50 disabled:border-slate-300 disabled:text-slate-500 disabled:bg-slate-100 font-semibold text-[13px] uppercase tracking-wide transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                CONTINUE BUILD
              </button>

              <button
                type="button"
                className="w-full py-2.5 px-4 rounded-lg bg-white border border-[#333e48] text-[#333e48] hover:bg-slate-50 font-semibold text-[13px] uppercase tracking-wide transition-colors cursor-pointer"
              >
                SUBMITTAL
              </button>
            </div>
          </div>

          {addedBanner && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-[13px] font-medium text-emerald-800">
              {addedBanner}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar + Expandable Price & Quantity Breakdown */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30">
        {mobileBreakdownOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/30 -z-10"
              onClick={() => setMobileBreakdownOpen(false)}
              aria-hidden="true"
            />
            <div className="bg-white border-t border-x border-[#ddd] rounded-t-2xl px-4 py-3.5 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-['Montserrat'] font-bold text-[13px] text-slate-800">
                  Price &amp; Quantity Breakdown
                </span>
                <button
                  type="button"
                  onClick={() => setMobileBreakdownOpen(false)}
                  className="text-[12px] font-semibold text-slate-800 hover:text-[#F5913B] bg-transparent border-0 p-0 cursor-pointer"
                >
                  Close ✕
                </button>
              </div>

              <div className="space-y-1.5 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-[11px] text-slate-800">
                    UNIT COST
                  </span>
                  <span className="font-['Montserrat'] font-bold text-[15px] text-slate-800">
                    <RollingNumber value={unitCost} />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold uppercase tracking-wider text-[11px] text-slate-800">
                    LABOR COST
                  </span>
                  <span className="font-['Montserrat'] font-semibold text-[14px] text-slate-800">
                    <RollingNumber value={laborCost} />
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-semibold text-slate-800">Quantity</span>
                  {quantity > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuantity(1)}
                      className="font-medium text-slate-800 hover:text-red-600 underline bg-transparent border-0 p-0 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-md border border-slate-300 bg-white text-slate-800 font-bold text-[15px] cursor-pointer"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    aria-label="Quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="flex-1 min-w-0 h-8 px-2 rounded-md border border-slate-300 bg-white text-[13px] font-bold text-center text-slate-800"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-8 h-8 rounded-md border border-slate-300 bg-white text-slate-800 font-bold text-[15px] cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[10, 50, 100, 500].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => setQuantity((q) => q + inc)}
                      className="flex-1 min-w-[44px] py-1 px-1.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-800 cursor-pointer"
                    >
                      +{inc}
                    </button>
                  ))}
                </div>

                <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-[13px] text-slate-800">
                  <span className="font-semibold">
                    Total ({quantity.toLocaleString()} {quantity === 1 ? 'unit' : 'units'})
                  </span>
                  <strong className="font-['Montserrat'] font-bold text-[15px] text-slate-900">
                    <RollingNumber value={totalPerUnit * quantity} />
                  </strong>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="bg-white border-t border-[#ddd] px-3 py-2.5 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileBreakdownOpen((prev) => !prev)}
              aria-expanded={mobileBreakdownOpen}
              className="flex items-center gap-2 text-left bg-transparent border-0 p-0 cursor-pointer"
            >
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-800 flex items-center gap-1">
                  <span>{quantity > 1 ? `Total (${quantity})` : 'Unit + Labor'}</span>
                  <svg
                    className={`w-3 h-3 transition-transform ${
                      mobileBreakdownOpen ? 'rotate-180' : ''
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                </div>
                <div className="font-['Montserrat'] font-bold text-[16px] text-slate-800 leading-none mt-0.5">
                  <RollingNumber value={totalPerUnit * quantity} />
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5">
              {nextEnabledStep && (
                <button
                  type="button"
                  onClick={handleContinueBuild}
                  className="h-9 px-2.5 rounded-lg bg-white border border-[#333e48] text-slate-800 font-semibold text-[11.5px] uppercase cursor-pointer"
                >
                  Continue
                </button>
              )}
              <button
                type="button"
                disabled={bomEntries.length === 0}
                onClick={handleAddToCart}
                className="h-9 px-3.5 rounded-lg bg-[#F5913B] hover:bg-[#e4812b] disabled:bg-slate-200 disabled:text-slate-600 text-white font-semibold text-[12px] uppercase cursor-pointer disabled:cursor-not-allowed border-0"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Sheet for 500-Product Search */}
      {mobileSheetOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSheetOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white rounded-t-2xl h-[82vh] flex flex-col p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <div>
                <h3 className="font-['Montserrat'] font-bold text-[15px] text-[#333e48] m-0">
                  Select {activeStepDef.shortLabel}
                </h3>
                <span className="text-[11px] text-slate-500">
                  {allStepProducts.length} available products
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="px-3 py-1 rounded-md bg-slate-100 text-[#333e48] font-semibold text-[13px] border-0 cursor-pointer"
              >
                Done
              </button>
            </div>
            {renderProductList(true)}
          </div>
        </div>
      )}
    </section>
  )
}
