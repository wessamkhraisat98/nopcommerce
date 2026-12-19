# CodeVault | كود فولت — Ready-Made Website Scripts Marketplace

A complete, production-styled E-Commerce platform for selling **ready-made website scripts and source-code templates**, built on **nopCommerce 5.00.2**, **.NET 10**, and **SQL Server**, featuring a custom **Dark Slate & Electric Indigo/Cyan** theme, bilingual **English (LTR) + Arabic (RTL)** storefronts, **60 curated digital scripts**, **discount vouchers**, **custom PDF invoices**, and a live **AI Script Architect** powered by local **Ollama**.

---

## Key Features

- **Custom Theme & Brand Identity (`Themes/CodeVault`)**:
  - Original **Dark Slate (`#070B16` / `#111A2E`) + Electric Indigo (`#6366F1`) + Cyan (`#22D3EE`)** developer marketplace theme.
  - Custom `<CodeVault/>` logo, bespoke homepage hero with interactive CLI preview, responsive mobile/tablet/desktop layouts, and full **English LTR (default)** + **Arabic RTL** language switcher.
  - Preserves `"Powered by nopCommerce"` footer attribution.
- **4 Categories × 15 Ready-Made Scripts = 60 Products (USD `$`)**:
  - **E-Commerce & Marketplaces (`/ecommerce-scripts`)** — 15 scripts (`CV-EC-001` .. `CV-EC-015`)
  - **SaaS & Admin Dashboards (`/saas-dashboards`)** — 15 scripts (`CV-SA-001` .. `CV-SA-015`)
  - **Booking, LMS & Service Portals (`/booking-lms-portals`)** — 15 scripts (`CV-BL-001` .. `CV-BL-015`)
  - **Corporate, Portfolio & Landing Kits (`/corporate-landing-kits`)** — 15 scripts (`CV-CL-001` .. `CV-CL-015`)
  - Every product includes a unique custom-rendered 960×640 UI mockup preview image, technical specifications, bilingual descriptions, and instant digital delivery configuration (`IsShipEnabled = false`).
- **Shopping Cart, Checkout, Vouchers & Branded PDF Invoices**:
  - Instant digital checkout (Guest or Registered customer) with One Page Checkout.
  - **3 Active Discount Vouchers**:
    - `VAULT15` — **15% OFF** order subtotal
    - `DEV10` — **$10 OFF** order subtotal
    - `PRO25` — **25% OFF** all **SaaS & Admin Dashboards** scripts
  - Custom **CodeVault** dark-slate & cyan PDF invoice generator (`/codevault/sample-invoice` and order invoices).
- **Functional AI Feature — AI Script Architect (`/ai-architect` & Floating Copilot)**:
  - Connects live to local **Ollama** (`qwen3:4b-instruct` / `qwen2.5:latest`) and live **SQL Server** catalog data via `CodeVaultController`.
  - Analyzes natural-language project goals (English or Arabic) with **Category**, **Max Budget ($)**, and **Tech Stack** filters.
  - Returns tailored script recommendations with **Match Score %**, **Architectural Justification**, **3-step Launch Roadmap**, **1-Click Add to Cart**, and **Head-to-Head AI Script Comparison**.
  - Accessible both on `/ai-architect` and via the **Floating AI Copilot Drawer** on every page.
- **Full Admin Panel (`/admin`)**:
  - Manage products, categories, customers, orders, vouchers/discounts, localization, and settings directly inside nopCommerce Admin.

---

## Quick Start

Run from the project folder in PowerShell:

```powershell
.\Start-CodeVault.ps1
```

| Endpoint | URL |
| --- | --- |
| Storefront | `http://localhost:5095` |
| All 60 Scripts | `http://localhost:5095/scripts` |
| AI Script Architect | `http://localhost:5095/ai-architect` |
| Admin Panel | `http://localhost:5095/admin` |
| Presentation Slides | `http://localhost:5095/codevault/presentation` |
| Sample PDF Invoice | `http://localhost:5095/codevault/sample-invoice` |

### Admin Demo Account
- **Email:** `admin@codevault.local`
- **Password:** `CodeVault@2026!`

---

## Architecture & Key Files

- `src/Presentation/Nop.Web/Themes/CodeVault/` — Custom dark developer theme, CSS design system, Razor views, and AI JS client
- `src/Presentation/Nop.Web/Controllers/CodeVaultController.cs` — `/scripts`, `/ai-architect`, Ollama LLM recommendation & comparison endpoints, sample PDF invoice, and presentation route
- `src/Libraries/Nop.Services/Common/Pdf/InvoiceDocument.cs` — Custom CodeVault PDF invoice masthead & branding
- `store-data/catalog.json` & `store-data/images/` — 60 ready-made scripts metadata and 60 bespoke preview mockups
- `tools/Import-CodeVaultStore.ps1` — Repeatable transactional SQL Server catalog, voucher, and localization importer
- `docs/CodeVault-Presentation.html` — Interactive project & AI feature presentation slides
