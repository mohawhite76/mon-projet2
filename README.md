# KOVO Frontend

Progressive Web App Next.js pour la plateforme de covoiturage étudiant KOVO.

## Stack Technique

- **Framework**: Next.js 14 (App Router)
- **UI**: shadcn/ui avec Tailwind CSS
- **State**: Zustand
- **Icons**: Lucide React
- **Maps**: Leaflet + React Leaflet
- **Images**: Cloudinary
- **PWA**: next-pwa

## Installation

```bash
npm install
```

## Configuration

Créer un fichier `.env.local` :

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## Build

```bash
npm run build
npm start
```

## Structure

```
kovo-frontend/
├── app/
│   ├── (main)/              # Pages principales avec layout
│   │   ├── page.tsx         # Accueil
│   │   └── layout.tsx       # Layout avec Header & BottomNav
│   ├── login/               # Page de connexion
│   ├── register/            # Page d'inscription
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Styles globaux
├── components/
│   ├── ui/                  # Composants shadcn/ui
│   ├── header.tsx           # Header desktop
│   ├── bottom-nav.tsx       # Navigation mobile
│   ├── trip-card.tsx        # Carte de trajet
│   ├── login-form.tsx       # Formulaire connexion
│   └── register-form.tsx    # Formulaire inscription
├── lib/
│   ├── api.ts               # Client API Axios
│   ├── store.ts             # Store Zustand
│   └── utils.ts             # Utilitaires
└── public/
    └── manifest.json        # Configuration PWA
```

## Fonctionnalités

### Authentification
- Inscription avec vérification email
- Connexion
- Réinitialisation mot de passe
- Gestion du profil

### Trajets
- Liste des trajets disponibles
- Recherche et filtres
- Création de trajet
- Réservation
- Détails du trajet avec carte

### Messagerie
- Conversations privées
- Notifications en temps réel
- Historique des messages

### Design
- Mode clair/sombre
- Mobile-first responsive
- Bottom navigation sur mobile
- Header fixe sur desktop
- PWA installable

## Design System

### Couleurs
- Thème minimaliste noir et blanc
- Support mode clair et sombre
- Variables CSS personnalisables

### Typography
- Font: Inter
- Tailles responsive

### Components
- Basés sur Radix UI
- Stylés avec Tailwind CSS
- Variants avec class-variance-authority

## PWA

L'application est une Progressive Web App avec :
- Offline support
- Installable sur mobile et desktop
- Icons et splash screens
- Service worker pour cache

## Performance

- Server-Side Rendering (SSR)
- Static Generation (SSG) pour pages statiques
- Image optimization avec Cloudinary
- Lazy loading des composants
- Code splitting automatique

## Accessibilité

- Composants ARIA-compliant
- Navigation clavier
- Contraste adapté
- Textes alternatifs

## Mobile

- Bottom navigation native
- Safe area insets pour iPhone
- Touch-friendly UI
- Viewport optimisé
