'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  QrCode,
  ShoppingCart,
  Sparkles,
  Trash2,
  Wifi,
} from 'lucide-react'

type Step = 'product' | 'cardTemplates' | 'builder' | 'pageTemplates' | 'profile' | 'cart' | 'checkout' | 'success'

type Material = 'pvc' | 'black' | 'gold' | 'silver' | 'bamboo'

type FrontLayout =
  | 'minimal'
  | 'center'
  | 'bold'
  | 'corner'
  | 'qr-focus'
  | 'signature'
  | 'monogram'
  | 'diagonal'
  | 'chip-left'

type BackLayout = 'back-minimal' | 'back-qr-center'

type CardConfig = {
  material: Material
  layout: FrontLayout
  name: string
  title: string
  company: string
  website: string
  showQR: boolean
  qrUrl: string
  logoText: string
  drawing: string | null
  drawingColor: string
  activeSide: 'front' | 'back'
  backLayout: BackLayout
  backText1: string
  backText2: string
  backShowQR: boolean
  backQRText: string
}

type ProfileTemplate = 'business' | 'creator' | 'realestate' | 'clinic' | 'portfolio' | 'vip'

type Profile = {
  template: ProfileTemplate
  name: string
  bio: string
  avatar: string
  phone: string
  email: string
  website: string
  whatsapp: string
  instagram: string
  linkedin: string
  address: string
  ctaPrimary: string
  ctaSecondary: string
  links: Array<{ label: string; icon: 'globe' | 'instagram' | 'message-circle' | 'link'; url: string }>
}

type CartItem = {
  type: 'card' | 'profile' | 'subscription'
  name: string
  price: number
  qty: number
  physical: boolean
  meta?: any
}

const PRICES = {
  pvc: 2800,
  metal: 7900,
  bamboo: 4200,
  profileProMonthly: 490,
  profileProYearly: 4900,
}

const SHIPPING = {
  standard: { label: 'Standard (3–7 jours)', price: 600 },
  express: { label: 'Express (1–3 jours)', price: 1200 },
  pickup: { label: 'Retrait / Pickup', price: 0 },
} as const

type ShipMethod = keyof typeof SHIPPING

type Checkout = {
  currency: 'DZD'
  customer: { fullName: string; phone: string; email: string }
  shipping: {
    country: string
    city: string
    address1: string
    address2: string
    zip: string
    method: ShipMethod
  }
  payment: { method: 'card' | 'cod' | 'crypto'; promo: string }
}

function formatMoney(amount: number) {
  const n = Math.round(Number(amount || 0))
  return new Intl.NumberFormat('fr-FR').format(n) + ' DA'
}

function materialClass(mat: Material) {
  if (mat === 'gold') return 'bg-gradient-to-br from-amber-200 to-amber-900'
  if (mat === 'silver') return 'bg-gradient-to-br from-slate-200 to-slate-600'
  if (mat === 'bamboo') return 'bg-gradient-to-br from-amber-700 to-stone-800'
  if (mat === 'pvc') return 'bg-gradient-to-br from-slate-900 to-black'
  return 'bg-gradient-to-br from-zinc-800 to-black'
}

function labelForMaterial(mat: Material) {
  if (mat === 'pvc') return 'PVC Premium'
  if (mat === 'bamboo') return 'Bamboo Naturel'
  if (mat === 'gold') return 'Or Edition'
  if (mat === 'silver') return 'Silver Edition'
  return 'Metal Noir'
}

function priceForMaterial(mat: Material) {
  if (mat === 'bamboo') return PRICES.bamboo
  if (mat === 'pvc') return PRICES.pvc
  return PRICES.metal
}

const CARD_PRESETS: Array<{ id: string; name: string; material: Material; layout: FrontLayout; config?: Partial<CardConfig> }> = [
  { id: 'pvc-minimal', name: 'PVC • Minimal Clean', material: 'pvc', layout: 'minimal', config: { showQR: true } },
  { id: 'pvc-bold', name: 'PVC • Bold Title', material: 'pvc', layout: 'bold', config: { showQR: false } },
  { id: 'pvc-center', name: 'PVC • Center Modern', material: 'pvc', layout: 'center', config: { showQR: true } },
  { id: 'pvc-qr', name: 'PVC • QR Focus', material: 'pvc', layout: 'qr-focus', config: { showQR: true } },
  { id: 'black-minimal', name: 'Metal Black • Minimal Pro', material: 'black', layout: 'minimal', config: { showQR: false } },
  { id: 'black-monogram', name: 'Metal Black • Monogram Lux', material: 'black', layout: 'monogram', config: { showQR: false } },
  { id: 'gold-signature', name: 'Gold • Signature', material: 'gold', layout: 'signature', config: { showQR: true } },
  { id: 'silver-center', name: 'Silver • Center Tech', material: 'silver', layout: 'center', config: { showQR: true } },
  { id: 'bamboo-eco', name: 'Bamboo • Eco Corner', material: 'bamboo', layout: 'corner', config: { showQR: true } },
  { id: 'bamboo-diagonal', name: 'Bamboo • Diagonal', material: 'bamboo', layout: 'diagonal', config: { showQR: true } },
  { id: 'chip-left', name: 'Chip • Left', material: 'black', layout: 'chip-left', config: { showQR: true } },
];

const PAGE_PRESETS: Array<{ id: string; name: string; template: ProfileTemplate; profile?: Partial<Profile> }> = [
  { id: 'biz-ceo', name: 'Business • CEO', template: 'business', profile: { name: 'Sami Ben', bio: 'Founder • APPLIX' } },
  { id: 'creator-links', name: 'Creator • Link-in-bio', template: 'creator', profile: { name: 'APPLIX', bio: 'Tous mes liens ✨' } },
  { id: 'realestate-agent', name: 'Real Estate • Agent', template: 'realestate', profile: { name: 'Sami • Real Estate', bio: 'Off-plan & Ready' } },
  { id: 'clinic-med', name: 'Clinic • Medical', template: 'clinic', profile: { name: 'MedPol Clinic', bio: 'Consultation • PRP' } },
  { id: 'portfolio', name: 'Portfolio • Minimal', template: 'portfolio', profile: { name: 'Sami Ben', bio: 'Portfolio • Work' } },
  { id: 'vip', name: 'VIP • Black Gold', template: 'vip', profile: { name: 'APPLIX VIP', bio: 'Accès VIP' } },
];

function CardFront({ c, isBuilder }: { c: CardConfig; isBuilder?: boolean }) {
  const edit = isBuilder
    ? 'px-1 rounded hover:bg-white/10 border border-transparent hover:border-white/20 cursor-pointer'
    : ''

  const Logo = (
    <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center font-black">
      {c.logoText || 'A'}
    </div>
  )

  const NFC = <Wifi className="w-5 h-5 rotate-90 text-white/70" />

  const QRLine = c.showQR ? (
    <div className="mt-3 flex items-center gap-2 text-[10px] text-white/70">
      <QrCode className="w-4 h-4" />
      <span className="truncate">{c.qrUrl}</span>
    </div>
  ) : null

  const Name = <span className={edit}>{c.name}</span>
  const Title = <span className={edit}>{c.title}</span>

  if (c.layout === 'minimal') {
    return (
      <div className="h-full">
        <div className="flex items-start justify-between">
          {Logo}
          {NFC}
        </div>
        <div className="mt-10">
          <div className="text-lg font-black leading-tight">{Name}</div>
          <div className="text-xs text-white/70 font-semibold">{Title}</div>
          <div className="mt-2 text-[10px] text-white/60">
            {c.company} • {c.website}
          </div>
          {QRLine}
        </div>
      </div>
    )
  }

  if (c.layout === 'center') {
    return (
      <div className="h-full flex flex-col items-center justify-between text-center">
        <div className="w-full flex items-center justify-between">
          {NFC}
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">TAP</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          {Logo}
          <div>
            <div className="text-xl font-black">{Name}</div>
            <div className="text-xs text-white/70 font-semibold">{Title}</div>
          </div>
          <div className="text-[10px] text-white/60">{c.company}</div>
          {QRLine}
        </div>
        <div className="w-full flex items-center justify-between text-[10px] text-white/70">
          <span>{c.website}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">NFC</span>
        </div>
      </div>
    )
  }

  if (c.layout === 'bold') {
    return (
      <div className="h-full">
        <div className="flex items-center justify-between">
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">APPLIX</span>
          {NFC}
        </div>
        <div className="mt-8">
          <div className="text-3xl font-black tracking-tight">{Name}</div>
          <div className="text-sm text-white/70 font-semibold">{Title}</div>
          <div className="mt-4 border-t border-white/15 pt-3 text-[10px] text-white/60 flex items-center justify-between">
            <span>{c.company}</span>
            <span>{c.website}</span>
          </div>
          {QRLine}
        </div>
      </div>
    )
  }

  if (c.layout === 'corner') {
    return (
      <div className="h-full">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {Logo}
            <div>
              <div className="text-lg font-black">{Name}</div>
              <div className="text-xs text-white/70 font-semibold">{Title}</div>
            </div>
          </div>
          {NFC}
        </div>
        <div className="mt-10 flex items-end justify-between">
          <div className="text-[10px] text-white/60">
            <div>{c.company}</div>
            <div>{c.website}</div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">Tap</span>
        </div>
        {QRLine}
      </div>
    )
  }

  if (c.layout === 'qr-focus') {
    return (
      <div className="h-full">
        <div className="flex items-start justify-between">
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">SCAN / TAP</span>
          {NFC}
        </div>
        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <div className="text-xl font-black">{Name}</div>
            <div className="text-xs text-white/70 font-semibold">{Title}</div>
            <div className="mt-2 text-[10px] text-white/60">{c.company}</div>
            <div className="text-[10px] text-white/60">{c.website}</div>
          </div>
          <div className="w-24 h-24 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
            <QrCode className="w-10 h-10 text-white/80" />
          </div>
        </div>
        <div className="mt-2 text-[10px] text-white/60 truncate">{c.qrUrl}</div>
      </div>
    )
  }

  if (c.layout === 'monogram') {
    const initials = (c.name || 'A')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join('')

    return (
      <div className="h-full">
        <div className="flex items-start justify-between">
          <Sparkles className="w-5 h-5 text-white/70" />
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">MONOGRAM</span>
        </div>
        <div className="mt-6 h-[140px] rounded-2xl border border-white/15 bg-black/30 flex items-center justify-center">
          <div className="text-6xl font-black tracking-tight text-white/90">{initials || 'A'}</div>
        </div>
        <div className="mt-4">
          <div className="text-lg font-black">{Name}</div>
          <div className="text-xs text-white/70 font-semibold">{Title}</div>
          <div className="mt-2 text-[10px] text-white/60">{c.website}</div>
          {QRLine}
        </div>
      </div>
    )
  }

  if (c.layout === 'diagonal') {
    return (
      <div className="h-full relative overflow-hidden">
        <div className="absolute -left-10 top-8 w-[120%] h-10 rotate-[-12deg] bg-white/10" />
        <div className="relative flex items-start justify-between">
          {Logo}
          <Sparkles className="w-5 h-5 text-white/70" />
        </div>
        <div className="relative mt-10">
          <div className="text-2xl font-black">{Name}</div>
          <div className="text-xs text-white/70 font-semibold">{Title}</div>
          <div className="mt-3 text-[10px] text-white/60">
            {c.company} • {c.website}
          </div>
          {QRLine}
        </div>
      </div>
    )
  }

  if (c.layout === 'chip-left') {
    return (
      <div className="h-full">
        <div className="flex items-start justify-between">
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">CHIP</span>
          {NFC}
        </div>
        <div className="mt-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl border border-white/15 bg-white/10 flex items-center justify-center">
            <Nfc className="w-7 h-7 text-white/80" />
          </div>
          <div>
            <div className="text-xl font-black">{Name}</div>
            <div className="text-xs text-white/70 font-semibold">{Title}</div>
            <div className="text-[10px] text-white/60">{c.company}</div>
            <div className="text-[10px] text-white/60">{c.website}</div>
          </div>
        </div>
        {QRLine}
      </div>
    )
  }

  // signature
  const first = (c.name || 'Nom').split(' ')[0] || 'Nom'
  return (
    <div className="h-full">
      <div className="flex items-start justify-between">
        <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">SIGNATURE</span>
        {NFC}
      </div>
      <div className="mt-8">
        <div className="text-[12px] text-white/70 font-semibold">{c.title}</div>
        <div className="text-2xl font-black">{Name}</div>
        <div className="mt-6 text-[26px] tracking-tight italic text-white/85 font-semibold">{first}</div>
        <div className="mt-4 border-t border-white/15 pt-3 flex items-center justify-between text-[10px] text-white/60">
          <span>{c.company}</span>
          <span>{c.website}</span>
        </div>
        {QRLine}
      </div>
    </div>
  )
}

function CardBack({ c }: { c: CardConfig }) {
  const Top = (
    <div className="flex items-center justify-between">
      <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">VERSO</span>
      <Sparkles className="w-5 h-5 text-white/70" />
    </div>
  )

  const Qr = c.backShowQR ? (
    <>
      <div className="mt-5 w-28 h-28 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
        <QrCode className="w-10 h-10 text-white/80" />
      </div>
      <div className="mt-2 text-[10px] text-white/60 truncate">{c.backQRText}</div>
    </>
  ) : null

  if (c.backLayout === 'back-minimal') {
    return (
      <div className="h-full">
        {Top}
        <div className="mt-10">
          <div className="text-sm font-black">{c.backText1}</div>
          <div className="text-xs text-white/70 font-semibold mt-1">{c.backText2}</div>
          {Qr}
        </div>
        <div className="mt-6 text-[10px] text-white/50">© APPLIX • NFC</div>
      </div>
    )
  }

  return (
    <div className="h-full">
      {Top}
      <div className="mt-8 flex flex-col items-center text-center">
        {Qr ?? <div className="mt-8 text-sm text-white/70">QR désactivé</div>}
        <div className="mt-4 text-xs text-white/70 font-semibold">{c.backText1}</div>
        <div className="text-[10px] text-white/60">{c.backText2}</div>
        <div className="mt-6 text-[10px] text-white/50">Tap • Scan • Share</div>
      </div>
    </div>
  )
}

function PhonePreview({ profile }: { profile: Profile }) {
  const dark = ['creator', 'realestate', 'portfolio', 'vip'].includes(profile.template)
  const Links = () => (
    <div className="mt-5 text-left">
      <div className={`text-xs font-black uppercase tracking-wider ${dark ? 'text-white/60' : 'text-gray-500'} mb-2`}>
        Liens
      </div>
      <div className="space-y-3">
        {profile.links.map((l) => (
          <a
            key={l.label}
            href={l.url}
            target="_blank"
            rel="noreferrer"
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl ${
              dark ? 'bg-white/5 border border-white/10 text-white' : 'bg-gray-100 border border-gray-200 text-gray-900'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="font-bold">{l.label}</span>
            </span>
            <ChevronRight className="w-4 h-4 opacity-60" />
          </a>
        ))}
      </div>
    </div>
  )

  if (profile.template === 'business') {
    return (
      <div className="min-h-full bg-white text-gray-900">
        <div className="h-28 bg-slate-950" />
        <div className="-mt-12 px-6 pb-8 text-center">
          <img src={profile.avatar} className="w-24 h-24 rounded-full border-4 border-white mx-auto shadow-lg mb-3 object-cover" />
          <h2 className="text-xl font-black">{profile.name}</h2>
          <p className="text-sm text-gray-500 font-semibold mb-5">{profile.bio}</p>
          <button className="w-full py-3 bg-slate-950 text-white rounded-xl font-black text-sm shadow-lg">
            {profile.ctaPrimary || 'Enregistrer Contact'}
          </button>
          <Links />
        </div>
      </div>
    )
  }

  if (profile.template === 'creator') {
    return (
      <div className="min-h-full bg-gradient-to-b from-black to-slate-950 text-white">
        <div className="px-6 pt-10 pb-8 text-center">
          <img src={profile.avatar} className="w-24 h-24 rounded-2xl mx-auto shadow-2xl mb-4 object-cover border border-white/10" />
          <h2 className="text-2xl font-black">{profile.name}</h2>
          <p className="text-sm text-white/70 font-semibold mb-6">{profile.bio}</p>
          <Links />
        </div>
      </div>
    )
  }

  if (profile.template === 'vip') {
    return (
      <div className="min-h-full bg-black text-white">
        <div className="px-6 pt-10 pb-8">
          <div className="p-4 rounded-3xl border border-yellow-400/20 bg-gradient-to-b from-yellow-500/10 to-transparent">
            <div className="flex items-center justify-between">
              <div className="font-black text-lg">VIP</div>
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-yellow-400/30 bg-yellow-400/10">Gold</span>
            </div>
            <h2 className="text-xl font-black mt-3">{profile.name}</h2>
            <Links />
          </div>
        </div>
      </div>
    )
  }

  // fallback for other templates
  return (
    <div className="min-h-full bg-gradient-to-b from-slate-950 to-black text-white">
      <div className="px-6 pt-10 pb-8">
        <h2 className="text-xl font-black">{profile.name}</h2>
        <p className="text-sm text-white/70 font-semibold mt-1">{profile.bio}</p>
        <Links />
      </div>
    </div>
  )
}

export default function NFCStudio() {
  const [step, setStep] = useState<Step>('product')
  const [isDrawingMode, setIsDrawingMode] = useState(false)
  const [cart, setCart] = useState<CartItem[]>([])
  const [lastOrder, setLastOrder] = useState<{ id: string } | null>(null)

  const [config, setConfig] = useState<CardConfig>({
    material: 'pvc',
    layout: 'minimal',
    name: 'VOTRE NOM',
    title: 'POSTE / TITRE',
    company: 'APPLIX',
    website: 'applix.io',
    showQR: true,
    qrUrl: 'https://applix.io/u/votre-nom',
    logoText: 'A',
    drawing: null,
    drawingColor: '#ffffff',
    activeSide: 'front',
    backLayout: 'back-minimal',
    backText1: 'Tap / Scan pour ouvrir',
    backText2: 'applix.io',
    backShowQR: true,
    backQRText: 'applix.io/u/votre-nom',
  })

  const [profile, setProfile] = useState<Profile>({
    template: 'business',
    name: 'Sami Ben',
    bio: 'Founder @ APPLIX',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=60',
    phone: '+213000000000',
    email: 'hello@applix.io',
    website: 'https://applix.io',
    whatsapp: 'https://wa.me/213000000000',
    instagram: 'https://instagram.com/app_lix',
    linkedin: 'https://linkedin.com',
    address: 'Alger, DZ',
    ctaPrimary: 'Enregistrer Contact',
    ctaSecondary: 'Prendre RDV',
    links: [
      { label: 'Site Web', icon: 'globe', url: 'https://applix.io' },
      { label: 'Instagram', icon: 'instagram', url: 'https://instagram.com/app_lix' },
      { label: 'WhatsApp', icon: 'message-circle', url: 'https://wa.me/213000000000' },
    ],
  })

  const [checkout, setCheckout] = useState<Checkout>({
    currency: 'DZD',
    customer: { fullName: '', phone: '', email: '' },
    shipping: { country: 'Algeria', city: 'Alger', address1: '', address2: '', zip: '', method: 'standard' },
    payment: { method: 'card', promo: '' },
  })

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isPaintingRef = useRef(false)

  const requiresShipping = useMemo(() => cart.some((it) => it.physical), [cart])
  const subtotal = useMemo(() => cart.reduce((sum, it) => sum + it.price * it.qty, 0), [cart])
  const shippingCost = useMemo(() => (requiresShipping ? SHIPPING[checkout.shipping.method].price : 0), [requiresShipping, checkout.shipping.method])
  const total = useMemo(() => subtotal + shippingCost, [subtotal, shippingCost])
  const cartCount = useMemo(() => cart.reduce((acc, it) => acc + it.qty, 0), [cart])

  function addToCart(item: Omit<CartItem, 'qty'> & { qty?: number }) {
    setCart((prev) => {
      const qty = item.qty ?? 1
      const key = `${item.type}|${item.name}`
      const existing = prev.find((x) => `${x.type}|${x.name}` === key)
      if (existing) return prev.map((x) => (x === existing ? { ...x, qty: x.qty + qty } : x))
      return [...prev, { ...item, qty }]
    })
  }

  function removeFromCart(i: number) {
    setCart((prev) => prev.filter((_, idx) => idx !== i))
  }

  function applyCardPreset(id: string) {
    const p = CARD_PRESETS.find((x) => x.id === id)
    if (!p) return
    setConfig((c) => ({
      ...c,
      material: p.material,
      layout: p.layout,
      activeSide: 'front',
      ...(p.config || {}),
    }))
    setStep('builder')
  }

  function applyPagePreset(id: string) {
    const p = PAGE_PRESETS.find((x) => x.id === id)
    if (!p) return
    setProfile((pr) => ({
      ...pr,
      template: p.template,
      ...(p.profile || {}),
    }))
    setStep('profile')
  }

  // === Drawing ===
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // (Re)load saved drawing when entering builder
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (config.drawing) {
      const img = new Image()
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0)
      }
      img.src = config.drawing
    }
  }, [step, config.drawing])

  function pointerToCanvas(e: PointerEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY
    return { x, y }
  }

  function startDraw(e: React.PointerEvent) {
    if (!isDrawingMode) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    isPaintingRef.current = true
    const { x, y } = pointerToCanvas(e.nativeEvent, canvas)
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.strokeStyle = config.drawingColor
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  function draw(e: React.PointerEvent) {
    if (!isDrawingMode) return
    if (!isPaintingRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    e.preventDefault()
    const { x, y } = pointerToCanvas(e.nativeEvent, canvas)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  function endDraw() {
    if (!isDrawingMode) return
    const canvas = canvasRef.current
    if (!canvas) return
    isPaintingRef.current = false
    setConfig((c) => ({ ...c, drawing: canvas.toDataURL('image/png') }))
  }

  function clearDrawing() {
    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      ctx?.clearRect(0, 0, canvas.width, canvas.height)
    }
    setConfig((c) => ({ ...c, drawing: null }))
  }

  // === UI blocks ===
  const TopBar = (
    <div className="sticky top-0 z-40 bg-white/5 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-6xl mx-auto h-16 px-4 flex items-center justify-between">
        <button
          onClick={() => setStep('product')}
          className="flex items-center gap-2 font-black tracking-tight"
        >
          <span className="w-9 h-9 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white/90" />
          </span>
          APPLIX <span className="hidden sm:inline text-xs text-white/60">NFC Studio Pro</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep('cart')}
            className="px-3 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 font-black text-sm flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Panier</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">{cartCount}</span>
          </button>
        </div>
      </div>
    </div>
  )

  const Shell = ({ children }: { children: React.ReactNode }) => (
    <div className="min-h-screen text-white bg-[radial-gradient(1200px_800px_at_30%_10%,rgba(120,160,255,0.22),transparent_60%),radial-gradient(900px_700px_at_75%_25%,rgba(165,120,255,0.20),transparent_55%),radial-gradient(900px_700px_at_50%_90%,rgba(60,220,255,0.12),transparent_60%),#05060A]">
      {TopBar}
      <div className="max-w-6xl mx-auto p-6">{children}</div>
    </div>
  )

  function placeOrder() {
    if (!checkout.customer.fullName || !checkout.customer.email) {
      alert('Ajoute au minimum : Nom complet + Email.')
      return
    }
    if (requiresShipping && !checkout.shipping.address1) {
      alert("Ajoute l'adresse de livraison.")
      return
    }
    const id = 'APX-' + Math.random().toString(16).slice(2, 10).toUpperCase()
    setLastOrder({ id })
    setCart([])
    setStep('success')
  }

  // === Screens ===
  if (step === 'success' && lastOrder) {
    return (
      <Shell>
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
            <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-400" />
            <h1 className="mt-4 text-3xl font-black">Confirmé ✅</h1>
            <p className="mt-2 text-white/70 font-semibold">ID: {lastOrder.id}</p>
            <button
              onClick={() => setStep('product')}
              className="mt-6 w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-black font-black"
            >
              Retour
            </button>
          </div>
        </div>
      </Shell>
    )
  }

  return (
    <Shell>
      {step === 'product' && (
        <>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-black">APPLIX NFC</h1>
              <p className="text-white/70 font-semibold">Choisis → Preview → Personnaliser → Checkout.</p>
            </div>
            <div className="hidden md:flex gap-2">
              <button onClick={() => setStep('cardTemplates')} className="px-4 py-3 rounded-xl bg-white text-black font-black">
                Templates Cartes
              </button>
              <button onClick={() => setStep('pageTemplates')} className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black">
                Templates Pages
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <ProductCard
              title="Carte PVC"
              desc="Propre + rapide"
              price={PRICES.pvc}
              preview={<CardPreview c={{ ...config, material: 'pvc', layout: 'minimal', showQR: true }} />}
              onCustomize={() => {
                setConfig((c) => ({ ...c, material: 'pvc', layout: 'minimal', showQR: true, activeSide: 'front' }))
                setStep('builder')
              }}
              onAdd={() => addToCart({ type: 'card', name: 'Carte PVC', price: PRICES.pvc, physical: true })}
            />
            <ProductCard
              title="Carte Métal"
              desc="Premium / Lux"
              price={PRICES.metal}
              preview={<CardPreview c={{ ...config, material: 'black', layout: 'signature', showQR: false }} />}
              onCustomize={() => {
                setConfig((c) => ({ ...c, material: 'black', layout: 'signature', showQR: false, activeSide: 'front' }))
                setStep('builder')
              }}
              onAdd={() => addToCart({ type: 'card', name: 'Carte Metal', price: PRICES.metal, physical: true })}
            />
            <ProductCard
              title="Carte Bamboo"
              desc="Eco / élégant"
              price={PRICES.bamboo}
              preview={<CardPreview c={{ ...config, material: 'bamboo', layout: 'corner', showQR: true }} />}
              onCustomize={() => {
                setConfig((c) => ({ ...c, material: 'bamboo', layout: 'corner', showQR: true, activeSide: 'front' }))
                setStep('builder')
              }}
              onAdd={() => addToCart({ type: 'card', name: 'Carte Bamboo', price: PRICES.bamboo, physical: true })}
            />
          </div>

          <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-black">Abonnements (Profil Pro)</div>
                <div className="text-sm text-white/70 font-semibold">Stats, CTA avancés, upgrades.</div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">PRO</span>
            </div>
            <div className="grid md:grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => addToCart({ type: 'subscription', name: 'Profil Pro Mensuel', price: PRICES.profileProMonthly, physical: false })}
                className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black"
              >
                Ajouter Mensuel ({formatMoney(PRICES.profileProMonthly)})
              </button>
              <button
                onClick={() => addToCart({ type: 'subscription', name: 'Profil Pro Annuel', price: PRICES.profileProYearly, physical: false })}
                className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black"
              >
                Ajouter Annuel ({formatMoney(PRICES.profileProYearly)})
              </button>
            </div>
          </div>
        </>
      )}

      {step === 'cardTemplates' && (
        <>
          <Header title="Templates Cartes" subtitle="Choisis un modèle → ensuite tu modifies." onBack={() => setStep('product')} />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CARD_PRESETS.map((p) => (
              <div key={p.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="rounded-3xl p-6 bg-gradient-to-b from-white/5 to-black/20 border border-white/10 flex justify-center">
                  <CardPreview c={{ ...config, ...p.config, material: p.material, layout: p.layout, activeSide: 'front' }} />
                </div>
                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{p.name}</div>
                    <div className="text-sm text-white/60 font-semibold mt-1">{labelForMaterial(p.material)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-sky-300">{formatMoney(priceForMaterial(p.material))}</div>
                  </div>
                </div>
                <button
                  onClick={() => applyCardPreset(p.id)}
                  className="mt-5 w-full py-4 rounded-full border border-white/10 bg-white/5 font-black"
                >
                  Personnaliser
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {step === 'builder' && (
        <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
          <div className="flex-1 flex items-center justify-center relative">
            <button
              onClick={() => setStep('cardTemplates')}
              className="absolute top-0 left-0 flex items-center gap-2 text-white/70 hover:text-white font-black"
            >
              <ArrowLeft className="w-4 h-4" /> Templates
            </button>

            <div className="absolute top-0 right-0 flex items-center gap-2">
              <button
                onClick={() => setConfig((c) => ({ ...c, activeSide: 'front' }))}
                className={`px-4 py-2 rounded-xl font-black ${config.activeSide === 'front' ? 'bg-white text-black' : 'border border-white/10 bg-white/5'}`}
              >
                Recto
              </button>
              <button
                onClick={() => setConfig((c) => ({ ...c, activeSide: 'back' }))}
                className={`px-4 py-2 rounded-xl font-black ${config.activeSide === 'back' ? 'bg-white text-black' : 'border border-white/10 bg-white/5'}`}
              >
                Verso
              </button>
            </div>

            <div className="w-[380px] h-[235px] max-w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
              <div className={`absolute inset-0 ${materialClass(config.material)}`} />
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute inset-0 p-5">
                {config.activeSide === 'front' ? <CardFront c={config} isBuilder /> : <CardBack c={config} />}
              </div>

              {/* drawing layer */}
              {config.activeSide === 'front' && (
                <canvas
                  ref={canvasRef}
                  width={380}
                  height={235}
                  className={`absolute inset-0 z-20 ${isDrawingMode ? 'pointer-events-auto' : 'pointer-events-none'}`}
                  onPointerDown={startDraw}
                  onPointerMove={draw}
                  onPointerUp={endDraw}
                  onPointerLeave={endDraw}
                />
              )}

              {/* show saved drawing */}
              {config.activeSide === 'front' && config.drawing && (
                <img src={config.drawing} className="absolute inset-0 z-10 pointer-events-none" alt="drawing" />
              )}
            </div>

            {isDrawingMode && config.activeSide === 'front' ? (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm">
                <span className="text-green-400 font-black">● Mode Dessin Actif</span>{' '}
                <span className="text-white/60 font-semibold">Dessinez sur la carte</span>
              </div>
            ) : null}
          </div>

          <div className="w-full lg:w-[520px] rounded-2xl border border-white/10 bg-white/5 p-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black">Builder Carte</h2>
                <p className="text-sm text-white/70 font-semibold">Pro • recto/verso • signature laser.</p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">{config.activeSide.toUpperCase()}</span>
            </div>

            {/* Material */}
            <div className="mt-6">
              <div className="text-xs font-black text-white/60 uppercase mb-2">Matière</div>
              <div className="grid grid-cols-5 gap-2">
                {(['pvc', 'black', 'gold', 'silver', 'bamboo'] as Material[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => setConfig((c) => ({ ...c, material: m }))}
                    className={`h-10 rounded-xl border ${config.material === m ? 'border-white' : 'border-white/10'} ${materialClass(m)}`}
                    title={labelForMaterial(m)}
                  />
                ))}
              </div>
            </div>

            {config.activeSide === 'front' ? (
              <>
                <div className="mt-6 p-4 rounded-xl border border-white/10 bg-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm font-black">Signature / Dessin (Style Papara)</div>
                    <button
                      onClick={() => setIsDrawingMode((v) => !v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black ${isDrawingMode ? 'bg-green-500 text-black' : 'border border-white/10 bg-white/5'}`}
                    >
                      {isDrawingMode ? 'Activé' : 'Activer'}
                    </button>
                  </div>
                  <p className="text-xs text-white/50 font-semibold mb-3">
                    Ajoutez votre signature ou un design unique directement sur la carte.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={clearDrawing}
                      className="flex-1 px-3 py-2 rounded-xl border border-white/10 bg-white/5 font-black text-xs flex items-center justify-center gap-2"
                    >
                      <Trash2 className="w-3 h-3" /> Effacer tout
                    </button>
                    <div className="px-3 py-2 rounded-xl border border-white/10 bg-black/30 text-xs font-black text-white/60 flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-white border border-white/20" /> Laser Blanc
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <Input label="Nom" value={config.name} onChange={(v) => setConfig((c) => ({ ...c, name: v }))} />
                  <Input label="Titre" value={config.title} onChange={(v) => setConfig((c) => ({ ...c, title: v }))} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Input label="Entreprise" value={config.company} onChange={(v) => setConfig((c) => ({ ...c, company: v }))} />
                  <Input label="Site" value={config.website} onChange={(v) => setConfig((c) => ({ ...c, website: v }))} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Input label="Logo (texte)" value={config.logoText} onChange={(v) => setConfig((c) => ({ ...c, logoText: v }))} />
                  <Input label="URL QR" value={config.qrUrl} onChange={(v) => setConfig((c) => ({ ...c, qrUrl: v }))} />
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs font-black text-white/60 uppercase">Afficher QR</div>
                  <button
                    onClick={() => setConfig((c) => ({ ...c, showQR: !c.showQR }))}
                    className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 font-black"
                  >
                    {config.showQR ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="text-xs font-black text-white/60 uppercase">Layout (recto)</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        'minimal',
                        'center',
                        'bold',
                        'corner',
                        'qr-focus',
                        'signature',
                        'monogram',
                        'diagonal',
                        'chip-left',
                      ] as FrontLayout[]
                    ).map((l) => (
                      <button
                        key={l}
                        onClick={() => setConfig((c) => ({ ...c, layout: l }))}
                        className={`p-3 rounded-xl text-xs font-black border ${config.layout === l ? 'border-white' : 'border-white/10'} bg-black/40 hover:bg-white/10`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <Input label="Texte 1" value={config.backText1} onChange={(v) => setConfig((c) => ({ ...c, backText1: v }))} />
                  <Input label="Texte 2" value={config.backText2} onChange={(v) => setConfig((c) => ({ ...c, backText2: v }))} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Input
                    label="QR Texte (verso)"
                    value={config.backQRText}
                    onChange={(v) => setConfig((c) => ({ ...c, backQRText: v }))}
                  />
                  <div>
                    <div className="text-xs font-black text-white/60 uppercase">QR Verso</div>
                    <button
                      onClick={() => setConfig((c) => ({ ...c, backShowQR: !c.backShowQR }))}
                      className="mt-2 w-full px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black"
                    >
                      {config.backShowQR ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <div className="text-xs font-black text-white/60 uppercase">Layout (verso)</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['back-minimal', 'back-qr-center'] as BackLayout[]).map((l) => (
                      <button
                        key={l}
                        onClick={() => setConfig((c) => ({ ...c, backLayout: l }))}
                        className={`p-3 rounded-xl text-xs font-black border ${config.backLayout === l ? 'border-white' : 'border-white/10'} bg-black/40 hover:bg-white/10`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="mt-6 border-t border-white/10 pt-6 space-y-3">
              <button
                onClick={() => {
                  const sku = config.material === 'bamboo' ? 'bamboo' : config.material === 'pvc' ? 'pvc' : 'metal'
                  const price = sku === 'bamboo' ? PRICES.bamboo : sku === 'pvc' ? PRICES.pvc : PRICES.metal
                  addToCart({ type: 'card', name: `Carte (${sku.toUpperCase()}) • ${config.layout}`, price, physical: true })
                  alert('Ajouté au panier ✅')
                }}
                className="w-full py-4 rounded-xl bg-white text-black font-black"
              >
                Ajouter au panier
              </button>
              <button
                onClick={() => setStep('pageTemplates')}
                className="w-full py-4 rounded-xl border border-white/10 bg-white/5 font-black"
              >
                Continuer → Templates Pages
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'pageTemplates' && (
        <>
          <Header title="Templates Pages" subtitle="Choisis une page → ensuite tu modifies." onBack={() => setStep('product')} />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PAGE_PRESETS.map((p) => (
              <div key={p.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="rounded-3xl p-6 bg-gradient-to-b from-white/5 to-black/20 border border-white/10 flex justify-center">
                  <div className="w-[320px] h-[620px] rounded-[52px] border-[10px] border-zinc-800 bg-white overflow-hidden shadow-2xl">
                    <PhonePreview profile={{ ...profile, ...(p.profile || {}), template: p.template }} />
                  </div>
                </div>
                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{p.name}</div>
                    <div className="text-sm text-white/60 font-semibold mt-1">Template • {p.template.toUpperCase()}</div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">Pro</span>
                </div>
                <button
                  onClick={() => applyPagePreset(p.id)}
                  className="mt-5 w-full py-4 rounded-full border border-white/10 bg-white/5 font-black"
                >
                  Personnaliser
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {step === 'profile' && (
        <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
          <div className="flex-1 flex items-center justify-center relative">
            <button
              onClick={() => setStep('pageTemplates')}
              className="absolute top-0 left-0 flex items-center gap-2 text-white/70 hover:text-white font-black"
            >
              <ArrowLeft className="w-4 h-4" /> Templates
            </button>
            <div className="w-[320px] h-[620px] rounded-[52px] border-[10px] border-zinc-800 bg-white overflow-hidden shadow-2xl">
              <PhonePreview profile={profile} />
            </div>
          </div>

          <div className="w-full lg:w-[520px] rounded-2xl border border-white/10 bg-white/5 p-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black">Editor Page</h2>
                <p className="text-sm text-white/70 font-semibold">Pro • rapide • partageable.</p>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">{profile.template.toUpperCase()}</span>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input label="Nom" value={profile.name} onChange={(v) => setProfile((p) => ({ ...p, name: v }))} />
                <Input label="Bio" value={profile.bio} onChange={(v) => setProfile((p) => ({ ...p, bio: v }))} />
              </div>
              <Input label="Avatar URL" value={profile.avatar} onChange={(v) => setProfile((p) => ({ ...p, avatar: v }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Téléphone" value={profile.phone} onChange={(v) => setProfile((p) => ({ ...p, phone: v }))} />
                <Input label="Email" value={profile.email} onChange={(v) => setProfile((p) => ({ ...p, email: v }))} />
              </div>
              <Input label="Website" value={profile.website} onChange={(v) => setProfile((p) => ({ ...p, website: v }))} />
              <Input label="WhatsApp" value={profile.whatsapp} onChange={(v) => setProfile((p) => ({ ...p, whatsapp: v }))} />
              <Input label="Instagram" value={profile.instagram} onChange={(v) => setProfile((p) => ({ ...p, instagram: v }))} />
              <Input label="LinkedIn" value={profile.linkedin} onChange={(v) => setProfile((p) => ({ ...p, linkedin: v }))} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="CTA 1" value={profile.ctaPrimary} onChange={(v) => setProfile((p) => ({ ...p, ctaPrimary: v }))} />
                <Input label="CTA 2" value={profile.ctaSecondary} onChange={(v) => setProfile((p) => ({ ...p, ctaSecondary: v }))} />
              </div>

              <div>
                <div className="text-xs font-black text-white/60 uppercase">Template page</div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {(['business', 'creator', 'realestate', 'clinic', 'portfolio', 'vip'] as ProfileTemplate[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setProfile((p) => ({ ...p, template: t }))}
                      className={`p-3 rounded-xl text-xs font-black border ${profile.template === t ? 'border-white' : 'border-white/10'} bg-black/40 hover:bg-white/10`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-6 space-y-3">
                <button
                  onClick={() => {
                    addToCart({ type: 'profile', name: `Page Profil • ${profile.template}`, price: 0, physical: false })
                    alert('Ajouté au panier ✅')
                  }}
                  className="w-full py-4 rounded-xl bg-white text-black font-black"
                >
                  Ajouter cette page au panier
                </button>
                <button
                  onClick={() => setStep('cart')}
                  className="w-full py-4 rounded-xl border border-white/10 bg-white/5 font-black"
                >
                  Aller au panier (Checkout)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 'cart' && (
        <>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-black">Panier</h1>
              <p className="text-white/70 font-semibold">Vérifie puis passe au paiement.</p>
            </div>
            <button onClick={() => setStep('product')} className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black">
              + Ajouter
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-3">
              {cart.length ? (
                cart.map((it, idx) => (
                  <div key={idx} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-black">{it.name}</div>
                        <div className="text-xs text-white/60 font-semibold">{it.type}</div>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">
                            {it.physical ? 'Livraison' : 'Digital'}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">x{it.qty}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black">{formatMoney(it.price * it.qty)}</div>
                        <button onClick={() => removeFromCart(idx)} className="mt-2 text-xs text-red-300 hover:text-red-200 font-black">
                          Retirer
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center">
                  <div className="font-black">Ton panier est vide</div>
                  <button onClick={() => setStep('product')} className="mt-5 px-6 py-3 rounded-xl bg-white text-black font-black">
                    Voir les produits
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 h-fit">
              <div className="font-black text-lg">Résumé</div>
              <div className="mt-4 space-y-2 text-sm text-white/80 font-semibold">
                <div className="flex justify-between">
                  <span>Sous-total</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Livraison</span>
                  <span>{formatMoney(shippingCost)}</span>
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-between font-black text-white">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>
              <button
                onClick={() => setStep('checkout')}
                disabled={!cart.length}
                className="mt-5 w-full px-4 py-3 rounded-xl bg-white text-black font-black disabled:opacity-40"
              >
                Continuer → Checkout
              </button>
            </div>
          </div>
        </>
      )}

      {step === 'checkout' && (
        <>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-black">Checkout</h1>
              <p className="text-white/70 font-semibold">Paiement + livraison.</p>
            </div>
            <button onClick={() => setStep('cart')} className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black">
              ← Retour panier
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="font-black text-lg">Infos client</div>
                <div className="grid md:grid-cols-2 gap-3 mt-4">
                  <Input label="Nom complet" value={checkout.customer.fullName} onChange={(v) => setCheckout((c) => ({ ...c, customer: { ...c.customer, fullName: v } }))} />
                  <Input label="Téléphone" value={checkout.customer.phone} onChange={(v) => setCheckout((c) => ({ ...c, customer: { ...c.customer, phone: v } }))} />
                  <Input label="Email" value={checkout.customer.email} onChange={(v) => setCheckout((c) => ({ ...c, customer: { ...c.customer, email: v } }))} />
                  <div className="hidden md:block" />
                </div>
              </div>

              {requiresShipping ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-lg">Livraison</div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">PHYSIQUE</span>
                  </div>
                  <div className="grid md:grid-cols-2 gap-3 mt-4">
                    <Input label="Pays" value={checkout.shipping.country} onChange={(v) => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, country: v } }))} />
                    <Input label="Ville" value={checkout.shipping.city} onChange={(v) => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, city: v } }))} />
                    <Input label="Adresse 1" value={checkout.shipping.address1} onChange={(v) => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, address1: v } }))} />
                    <Input label="Adresse 2" value={checkout.shipping.address2} onChange={(v) => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, address2: v } }))} />
                    <Input label="ZIP" value={checkout.shipping.zip} onChange={(v) => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, zip: v } }))} />
                  </div>
                  <div className="mt-5">
                    <div className="text-xs font-black text-white/60 uppercase mb-2">Méthode</div>
                    <div className="grid md:grid-cols-3 gap-2">
                      {(Object.keys(SHIPPING) as ShipMethod[]).map((m) => {
                        const s = SHIPPING[m]
                        const active = checkout.shipping.method === m
                        return (
                          <button
                            key={m}
                            onClick={() => setCheckout((c) => ({ ...c, shipping: { ...c.shipping, method: m } }))}
                            className={`p-3 rounded-xl border ${active ? 'border-white' : 'border-white/10'} bg-black/40 hover:bg-white/10 text-left`}
                          >
                            <div className="font-black text-sm">{s.label}</div>
                            <div className="text-xs text-white/60 font-semibold">{formatMoney(s.price)}</div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-lg">Livraison</div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">DIGITAL</span>
                  </div>
                  <p className="text-sm text-white/70 font-semibold mt-2">Aucune livraison requise.</p>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="font-black text-lg">Paiement</div>
                <div className="grid md:grid-cols-3 gap-2 mt-4">
                  {(['card', 'cod', 'crypto'] as const).map((m) => {
                    const active = checkout.payment.method === m
                    return (
                      <button
                        key={m}
                        onClick={() => setCheckout((c) => ({ ...c, payment: { ...c.payment, method: m } }))}
                        className={`p-3 rounded-xl border ${active ? 'border-white' : 'border-white/10'} bg-black/40 hover:bg-white/10 text-left`}
                      >
                        <div className="font-black text-sm">{m}</div>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-4">
                  <Input
                    label="Code promo"
                    value={checkout.payment.promo}
                    onChange={(v) => setCheckout((c) => ({ ...c, payment: { ...c.payment, promo: v } }))}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 h-fit">
              <div className="font-black text-lg">Résumé</div>
              <div className="mt-4 space-y-2 text-sm text-white/80 font-semibold">
                <div className="flex justify-between">
                  <span>Sous-total</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Livraison</span>
                  <span>{formatMoney(shippingCost)}</span>
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-between font-black text-white">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
              </div>
              <button onClick={placeOrder} className="mt-5 w-full px-4 py-3 rounded-xl bg-white text-black font-black">
                Payer & Finaliser
              </button>
            </div>
          </div>
        </>
      )}
    </Shell>
  )
}

function Header({ title, subtitle, onBack }: { title: string; subtitle: string; onBack: () => void }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="text-white/70 font-semibold">{subtitle}</p>
      </div>
      <button onClick={onBack} className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 font-black">
        ← Retour
      </button>
    </div>
  )
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs font-black text-white/60 uppercase">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full bg-black/40 border border-white/10 rounded-xl p-3 text-white font-semibold focus:border-white outline-none focus:bg-white/5 transition-colors"
      />
    </div>
  )
}

function CardPreview({ c }: { c: CardConfig }) {
  return (
    <div className="relative w-[320px] max-w-full aspect-[85.6/54] rounded-2xl overflow-hidden border border-white/10 shadow-[0_20px_70px_rgba(0,0,0,0.55)]">
      <div className={`absolute inset-0 ${materialClass(c.material)}`} />
      <div className="absolute inset-0 bg-black/30" />
      <div className="absolute inset-0 p-5">
        <CardFront c={c} />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent opacity-60 animate-[shine_4.5s_linear_infinite]" />
      <style jsx>{`
        @keyframes shine {
          0% {
            transform: translateX(-160%) skewX(-20deg);
          }
          100% {
            transform: translateX(210%) skewX(-20deg);
          }
        }
      `}</style>
    </div>
  )
}

function ProductCard({
  title,
  desc,
  price,
  preview,
  onCustomize,
  onAdd,
}: {
  title: string
  desc: string
  price: number
  preview: React.ReactNode
  onCustomize: () => void
  onAdd: () => void
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-black">{title}</div>
          <div className="text-sm text-white/70 font-semibold">{desc}</div>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/15 bg-white/5">{formatMoney(price)}</span>
      </div>
      <div className="mt-4 flex items-center justify-center">{preview}</div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={onCustomize} className="py-3 rounded-xl bg-white text-black font-black">
          Personnaliser
        </button>
        <button onClick={onAdd} className="py-3 rounded-xl border border-white/10 bg-white/5 font-black">
          Ajouter
        </button>
      </div>
    </div>
  )
}
