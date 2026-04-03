# Design System — Roofly

## Direction artistique

Roofly adopte une esthetique **immobilier de luxe** inspiree des agences haut de gamme (Sotheby's, Christie's Real Estate). Le design est epure, editorial, avec une attention particuliere aux typographies et aux espaces blancs.

---

## Couleurs

### Palette principale
| Token | Hex | Usage |
|-------|-----|-------|
| Navy Deep | `#0D1B2E` | Fonds hero, sections sombres |
| Navy Primary | `#1E3A5F` | Boutons, sidebar owner, liens, textes principaux |
| Navy Hover | `#162d4a` | Hover des boutons navy |
| Gold Accent | `#D4AF37` | Accents luxe, badges, highlights |
| Orange Accent | `#F97316` | Sidebar tenant, CTA secondaires |
| Admin Dark | `#1F2937` | Sidebar admin |
| Cream | `#FAFAF8` | Fond des formulaires, sections claires |
| White | `#FFFFFF` | Fond principal |

### Couleurs semantiques
| Usage | Couleur |
|-------|---------|
| Succes | `emerald-500` / `emerald-600` |
| Erreur | `red-500` / `red-700` |
| Warning | `amber-500` |
| Info | `blue-500` |
| En attente | `gray-400` |

### Opacites
- Overlays sombres : `from-[#0D1B2E]/80 via-[#1E3A5F]/60 to-[#0D1B2E]/90`
- Glass : `bg-white/95 backdrop-blur-md` ou `bg-white/10 backdrop-blur-sm`
- Texte attenue : `text-white/60`, `text-white/50`, `text-gray-400`

---

## Typographie

### Polices
| Police | Usage | Classe |
|--------|-------|--------|
| Cormorant Garamond | Titres display, headings hero | `.font-display` |
| Inter | Corps de texte, UI, formulaires | defaut Tailwind |

### Echelle typographique
| Element | Taille | Classe |
|---------|--------|--------|
| Hero heading | 5xl-7xl | `font-display text-5xl md:text-7xl font-light` |
| Page heading | 4xl-5xl | `font-display text-4xl md:text-5xl font-light` |
| Section heading | 2xl-3xl | `font-display text-2xl font-light` |
| Card title | base-lg | `font-semibold text-base` |
| Body | sm-base | `text-sm text-gray-600` |
| Label | xs | `text-xs font-semibold tracking-wider uppercase text-gray-400` |
| Eyebrow | 11px | `text-[11px] tracking-[0.35em] uppercase font-medium` |
| Badge | 10px-11px | `text-[10px] font-bold tracking-wide` |

### Style italic luxe
Les mots-cles sont mis en valeur avec un italic dore :
```html
<em className="italic text-[#D4AF37]">magnifie</em>
```

---

## Espacement

### Principes
- Genereux : les sections respirent avec `py-16` a `py-24`
- Asymetrique : les marges verticales sont plus grandes que les horizontales
- Padding interieur des cards : `p-6` a `p-8`
- Gaps entre cards : `gap-5` a `gap-6`

### Container
- Max width : `max-w-7xl mx-auto px-6 md:px-10`
- Forms : `max-w-sm` a `max-w-md`

---

## Composants

### Boutons
```
Primary (navy) : bg-[#1E3A5F] text-white py-3.5-4 rounded-xl font-semibold
                 hover:bg-[#162d4a] hover:shadow-xl hover:shadow-[#1E3A5F]/20
Gold (featured): bg-[#D4AF37] text-white hover:bg-[#C09F27]
                 shadow-lg shadow-[#D4AF37]/20
Orange (tenant): bg-[#F97316] text-white hover:bg-orange-500
Outline :        border border-gray-200 text-gray-700 hover:bg-gray-50
```

### Cards
```
Standard :  bg-white rounded-2xl border border-gray-100 shadow-sm
            hover:shadow-md hover:-translate-y-1 transition-all
Featured :  border-[#D4AF37] shadow-2xl shadow-[#D4AF37]/10
            ring-1 ring-[#D4AF37]/30
Sticky :    sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm
```

### Inputs
```
Standard :  bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-sm
            focus:ring-2 focus:ring-[#1E3A5F]/15 focus:border-[#1E3A5F]
            placeholder-gray-300
Label :     text-[10px] font-semibold text-gray-400 tracking-[0.2em] uppercase mb-2
```

### Separateurs
```
Standard :  h-px bg-gray-100
Luxe :      h-px bg-gradient-to-r from-[#D4AF37]/40 via-gray-200 to-transparent
Section :   border-t border-gray-100
```

### Badges
```
Status actif :  flex items-center gap-1.5 text-emerald-600
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
Type badge :    bg-white/90 backdrop-blur-sm text-[#1E3A5F] text-[11px]
                font-semibold px-2.5 py-1 rounded-full
Gold badge :    bg-[#D4AF37] text-white text-[11px] font-bold px-4 py-1 rounded-full
```

---

## Animations

### Fade Up (entree de page)
```css
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fade-up { animation: fadeUp 0.6s ease-out forwards; }
.fade-up-1 { animation-delay: 0.1s; }
.fade-up-2 { animation-delay: 0.2s; }
```

### Zoom image (card hover)
```css
.card-img-wrap img {
  transition: transform 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.card-img-wrap:hover img {
  transform: scale(1.08);
}
```

### Hero image (zoom lent)
```css
.hero-img {
  animation: heroZoom 8s ease-out forwards;
}
@keyframes heroZoom { to { transform: scale(1.05); } }
```

### Shimmer gold
```css
.badge-gold {
  background: linear-gradient(90deg, #D4AF37 25%, #F5E27D 50%, #D4AF37 75%);
  background-size: 200% auto;
  animation: shimmer 3s linear infinite;
}
```

---

## Layouts

### PublicLayout
- Header fixe, transparent au top, blanc avec blur en scroll
- Footer navy sombre avec drapeaux et liens
- Cache sur les pages auth (/login, /register)

### OwnerLayout
- Sidebar gauche `bg-[#1E3A5F]` (collapsible en mobile)
- Header blanc avec nom d'utilisateur et notifications
- Content area avec fond blanc

### TenantLayout
- Meme structure que OwnerLayout
- Sidebar `bg-[#F97316]`

### AdminLayout
- Meme structure que OwnerLayout
- Sidebar `bg-[#1F2937]`
- Badge ADMIN rouge

---

## Responsive

### Breakpoints (Tailwind defaults)
| Breakpoint | Taille | Usage |
|-----------|--------|-------|
| sm | 640px | Grilles 2 colonnes |
| md | 768px | Sidebar visible, navigation desktop |
| lg | 1024px | Layouts split-screen, 3-4 colonnes |
| xl | 1280px | Tailles de texte hero maximales |

### Patterns
- **Mobile first** : toujours commencer par le mobile
- **Sidebar** : overlay en mobile, fixe en desktop
- **Grilles** : `grid-cols-1` → `sm:grid-cols-2` → `lg:grid-cols-3`
- **Split screen** (auth) : `hidden lg:flex lg:w-[45-55%]`
- **Hero text** : `text-5xl md:text-7xl`
- **Container** : `px-6 md:px-10`

---

## Images

### Sources
Photos de luxe via Unsplash avec parametres optimises :
```
?w=1600&auto=format&fit=crop&q=85   # Hero (grande)
?w=800&auto=format&fit=crop&q=80    # Cards (moyenne)
?w=400&auto=format&fit=crop&q=75    # Thumbnails (petite)
```

### Fallback
Si pas de photo, utiliser les images par defaut :
```
https://images.unsplash.com/photo-1613490493576-7fde63acd811  # Villa luxe
https://images.unsplash.com/photo-1600596542815-ffad4c1539a9  # Maison moderne
https://images.unsplash.com/photo-1618221195710-dd6b41faaea6  # Interieur luxe
https://images.unsplash.com/photo-1505843513577-22bb7d21e455  # Villa piscine
```

### Overlays
Toujours ajouter un gradient sur les images hero :
```
bg-gradient-to-t from-black/50 via-transparent to-black/20
```
