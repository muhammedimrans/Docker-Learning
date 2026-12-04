# Docker Studio — Interactive Docker Learning Platform

**Live Website:** [https://muhammedimrans.github.io/Docker-Learning/](https://muhammedimrans.github.io/Docker-Learning/)

An interactive, visual web platform for learning Docker from beginner fundamentals to production engineering. Explore how Docker works under the hood through animated isometric architecture diagrams, step-by-step explanations, an in-browser Docker CLI & Dockerfile cache sandbox, hands-on practice drills, and official-docs cheatsheets.

---

## Features

- **27 Interactive Lessons across 8 Modules** — Step through Docker architecture, Overlay2 layers, storage, networking, Docker Compose, Linux namespaces & cgroups, security hardening, and production CI/CD.
- **Animated Isometric Architecture Diagrams** — Watch requests, image layers, sockets, and kernel primitives animate at every step with replay/pause controls and keyboard shortcuts (`←` / `→` step, `R` replay, `Space` pause).
- **Easy Mode & Original Technical Toggle** — Switch instantly between plain-English explanations with real-life examples and deep technical documentation without losing your place.
- **Day & Night View** — Comfortable light and dark themes accessible from the top bar.
- **Interactive CLI Lab & Dockerfile Cache Analyzer** — Run simulated `docker` and `docker compose` commands in the browser and test how Dockerfile instruction ordering impacts BuildKit layer caching and multi-stage image size.
- **18 Practice Drills & 32 Command Cheatsheets** — Reinforce concepts with interactive challenges and copy-ready Docker command references.
- **Instant Search (`Ctrl+K` / `Cmd+K`)** — Jump straight to any lesson, topic, or Docker command.

---

## Course Curriculum

1. **01. Foundations** *(4 lessons)* — How `docker run` Works, Containers vs Virtual Machines, Container Lifecycle & Core CLI, Docker Alternatives, Setup & Docker Hub
2. **02. Images & Dockerfiles** *(5 lessons)* — Images, UnionFS & Overlay2, Anatomy of a Dockerfile, BuildKit Cache & Layer Ordering, Multi-Stage Builds, Dangling Images, Prune & Offline Transfer
3. **03. Data & Storage** *(3 lessons)* — Writable Layer & The Ephemeral Trap, Named Volumes vs Bind Mounts, `tmpfs` Mounts & Storage Strategy
4. **04. Networking** *(3 lessons)* — Bridge Networks & Embedded DNS, Port Publishing & Packet Flow, Host, None, Overlay, Macvlan & IPvlan Drivers
5. **05. Docker Compose** *(3 lessons)* — Compose YAML Anatomy, Healthchecks & Startup Dependencies, Profiles, Overrides & Compose Watch
6. **06. Linux Internals** *(3 lessons)* — Linux Namespaces (PID, NET, MNT, UTS), Cgroups v2 & Resource Governance, `containerd`, Shim & OCI Runtime (`runc`)
7. **07. Security & Hardening** *(3 lessons)* — Non-Root Users & Rootless Docker, Linux Capabilities & Seccomp Profiles, Build Secrets, Runtime Secrets & CVE Scanning
8. **08. Production & CI/CD** *(3 lessons)* — Healthchecks, Signals & Zero-Downtime Shutdown, Monitoring & Troubleshooting (`cAdvisor`, Events & Logs), Production Blueprint (Logging, Buildx, Promotion & Swarm)

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4
- **Animations & Icons:** Motion, Lucide React
- **Build Tool:** Vite 8

---

## Getting Started Locally

**Prerequisites:** Node.js `20.19+` or `22+`

```bash
# Install dependencies
npm install

# Start local development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Type-Check & Tests

```bash
# TypeScript check
npm run lint

# Run unit tests for the CLI simulator, Dockerfile analyzer & progress engine
npx tsx --test src/engine/engines.test.ts
```

---

## Deployment

This project is a 100% static client-side web app (`dist/`) with no backend or API keys required.

### GitHub Pages
A workflow is included at `.github/workflows/deploy-pages.yml`:
1. In your GitHub repository, go to **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push to `main` to automatically build and publish to [https://muhammedimrans.github.io/Docker-Learning/](https://muhammedimrans.github.io/Docker-Learning/).

### Cloudflare Pages
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** `22` (pinned automatically via `.nvmrc` and `.node-version`)
