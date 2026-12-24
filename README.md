# NoteGenie — Academic Marketplace & AI Study Assistant Platform

> **NoteGenie** is a full-stack MERN platform built for higher education and distance-learning students (IGNOU, State & Central Universities). The primary product is a **comprehensive academic study-material store** where students browse, filter, preview, and download solved assignments, previous years' question papers, study guides, reference books, and curated combo packs.
>
> In addition to the marketplace, NoteGenie includes an **integrated AI Study Assistant suite** (document summarization, flashcards with spaced repetition, practice quizzes, mind maps, audio listen mode, and an AI tutor powered by Google Gemini & Vector RAG).

[![Live Demo](https://img.shields.io/badge/Live_Storefront-notegenie--pro.vercel.app-4F46E5?style=for-the-badge&logo=vercel)](https://notegenie-pro.vercel.app/)
[![Author Portfolio](https://img.shields.io/badge/Portfolio-zaid--pro.vercel.app-000000?style=for-the-badge&logo=vercel)](https://zaid-pro.vercel.app/)

---

## 🌐 Live Production Application

- **Live URL:** [https://notegenie-pro.vercel.app](https://notegenie-pro.vercel.app)
- **Author Portfolio:** [https://zaid-pro.vercel.app](https://zaid-pro.vercel.app)
- **GitHub Repository:** [https://github.com/zaid154/NoteGenie](https://github.com/zaid154/NoteGenie)

---

## Table of Contents

1. [Architecture & Product Philosophy](#architecture--product-philosophy)
2. [Core Features](#core-features)
   - [Store & Academic Marketplace](#1-store--academic-marketplace-primary-product)
   - [Digital & Physical Product Fulfillment](#2-digital--physical-product-system)
   - [OTP-Verified Authentication Flow](#3-otp-verified-authentication-zero-junk-db)
   - [AI Study Suite (Bonus Dashboard Add-ons)](#4-ai-study-suite-bonus-dashboard-add-ons)
   - [Workspaces & Collaboration](#5-workspaces--collaboration)
   - [Admin Panel, Feature Toggles & System Control](#6-admin-panel-feature-toggles--system-control)
3. [Tech Stack](#tech-stack)
4. [Project Directory & File Map](#project-directory--file-map)
   - [Root & Documentation](#root--documentation)
   - [Client Structure (`client/`)](#client-structure-client)
   - [Server Structure (`server/`)](#server-structure-server)
5. [Installation & Setup](#installation--setup)
   - [Prerequisites](#prerequisites)
   - [Step-by-Step Local Setup](#step-by-step-local-setup)
   - [Available NPM Scripts](#available-npm-scripts)
6. [Environment Variables Reference](#environment-variables-reference)
   - [Server Core](#server-core)
   - [AI / Google Gemini](#ai--google-gemini)
   - [Email & OTP (SMTP / Brevo)](#email--otp-smtp--brevo)
   - [Payments & Billing (Razorpay / Stripe)](#payments--billing-razorpay--stripe)
   - [Storefront Contact & Social Fallbacks](#storefront-contact--social-fallbacks)
   - [Client-side Env (`client/.env`)](#client-side-env-clientenv)
7. [Frontend Routing Architecture](#frontend-routing-architecture)
8. [Backend API Endpoints](#backend-api-endpoints)
9. [Database Collections & Models](#database-collections--models)
10. [Security & Robustness Measures](#security--robustness-measures)
11. [Testing & Payment Simulation](#testing--payment-simulation)
12. [Troubleshooting & FAQ](#troubleshooting--faq)
13. [Deployment Guide](#deployment-guide)

---

## Architecture & Product Philosophy

```text
                                 ┌─────────────────────────────────────────┐
                                 │       Public Storefront ("/")           │
                                 │   - Solved Assignments & Papers         │
                                 │   - Help Books & Combo Bundles          │
                                 │   - Free & Paid Instant Downloads       │
                                 └────────────────────┬────────────────────┘
                                                      │
                       ┌──────────────────────────────┴──────────────────────────────┐
                       │                                                             │
        ┌──────────────▼──────────────┐                               ┌──────────────▼──────────────┐
        │      Secure Checkout        │                               │   OTP-Verified Sign Up      │
        │  - Razorpay UPI / Cards     │                               │  - PendingSignup (TTL auto) │
        │  - Tokenized Downloads      │                               │  - Real User created on OTP │
        │  - Order History & Storage  │                               └──────────────┬──────────────┘
        └─────────────────────────────┘                                              │
                                                                      ┌──────────────▼──────────────┐
                                                                      │   Student App Dashboard     │
                                                                      │  - AI Summaries (PDF/Docs)  │
                                                                      │  - Spaced Rep Flashcards    │
                                                                      │  - AI Quizzes & Analytics   │
                                                                      │  - Vector RAG AI Tutor      │
                                                                      │  - Study Workspaces         │
                                                                      └─────────────────────────────┘
```

1. **Store-First Design**: The root route (`/`) serves the public academic store. Visitors can search by university, program, course code, and category without signing up. Free resources can be downloaded immediately, and premium resources/combos are purchased through Razorpay.
2. **Zero-Junk Authentication**: Unverified registrations are kept in temporary TTL collections (`PendingSignup`) and only converted to real accounts upon correct 6-digit email OTP verification.
3. **Integrated AI Utility**: All registered users receive access to AI-powered study tools (summarization, flashcards, quizzes, and RAG tutor chat) as free workspace utilities to complement their academic materials.
4. **Granular Admin Controls**: Site administrators can dynamically toggle features, adjust themes, manage custom billing plans, rotate API keys, inspect order tokens, and moderate content with audit logging.

---

## Core Features

### 1. Store & Academic Marketplace (Primary Product)
- **Hierarchy-Driven Discovery**: Explore study material classified by **University** (e.g. IGNOU, DU), **Program / Degree** (e.g. BCA, MCA, BCOM, MBA), **Course Code** (e.g. MCS-011, BEGC-132), **Category**, and **Exam Session**.
- **Dual Search System**:
  - Hero search bar with instant keyword matching.
  - Multi-tiered filter dropdowns on `/store` (University + Category + Program + Course).
- **Curated Discovery Strips**:
  - *Recently Viewed*: Privacy-first client-side browsing history (`localStorage`).
  - *Recommended for You*: Dynamically matches viewed categories.
  - *Free First*, *Most Downloaded (Popular)*, and *Just Added (Latest)*.
- **Cart & Combo Packs**: Add single items or bundles with built-in discount pricing.
- **My Downloads Vault**: Permanent access to purchased and claimed digital materials with one-click redownloads.

### 2. Digital & Physical Product System
- **Digital Materials**:
  - Encrypted file handling with GridFS / local storage.
  - Unguessable cryptographically secure download tokens.
  - Download attempt limits, expiry days, and complete audit logging (`DownloadLog`).
  - Strict server verification ensuring downloads cannot be triggered without confirmed payment.
- **Physical Materials**:
  - Inventory management (SKU, stock count, weight in grams, dimensions).
  - Shipping address collection during checkout.
  - Admin courier and consignment tracking updates.

### 3. OTP-Verified Authentication (Zero Junk DB)
- **Two-Step Registration**:
  1. `POST /api/auth/register` creates a hashed `PendingSignup` entry with an expiring 6-digit numeric OTP and sends an HTML/plain email.
  2. `POST /api/auth/verify-email` verifies the OTP, provisions the real `User` document, and issues the JWT.
- **Brute-Force & Flood Protection**:
  - Maximum 5 failed attempts per pending signup before the record is discarded.
  - 45-second resend cooldown timer.
  - Automatic MongoDB TTL index removes abandoned signups after 24 hours.

### 4. AI Study Suite (Bonus Dashboard Add-ons)
- **Multi-Format Ingestion**:
  - PDFs (with binary magic-byte verification `%PDF-`).
  - Microsoft Word documents (`.docx` parsed via Mammoth).
  - PowerPoint presentations (`.pptx` parsed via OfficeParser).
  - Raw text, markdown, and articles.
  - Public web links (SSRF-protected).
  - YouTube video transcripts via `youtube-transcript`.
- **Intelligent Notes & Mind Maps**: Clean structured notes generation with interactive visual mind map exploration.
- **Audio Listen Mode**: Built-in Text-to-Speech (TTS) hook with adjustable playback speed and speech synthesis.
- **Adaptive Flashcards**: Flashcard sets with SuperMemo SM-2 spaced repetition algorithms (`again`, `hard`, `good`, `easy`).
- **AI Quizzes & Analytics**: Multiple-choice quiz generator with explanations, scoring history, and study streak tracking.
- **Hybrid Vector RAG Tutor**: Per-document and global AI tutor chat powered by Google Gemini embeddings and Atlas Vector Search (with automatic lexical fallback).
- **Multi-Key Load Balancing**: Automatic distribution of requests across multiple Gemini API keys with failure detection, exponential retry, and model fallbacks.

### 5. Workspaces & Collaboration
- Team and peer study spaces with invite codes.
- Shared documents, notes, and resources with role-based access.

### 6. Admin Panel, Feature Toggles & System Control
- **Dynamic Feature Toggles**: Turn on/off `upload`, `askAi`, `analytics`, `billing`, `store`, or `workspaces` in real time with 30-second in-memory caching.
- **Theme & Accent Engine**: Configure site-wide default modes (Light/Dark) and accent themes (Indigo, Violet, Blue, Emerald) from the admin panel.
- **Order Management**: Inspect orders, regenerate expired download tokens, update shipping tracking numbers, and view download history.
- **API Key & Usage Monitoring**: Encrypted storage for Gemini keys, live rate-limit tuning, and token cost tracking (`ApiUsage`).
- **Granular Permissions**: Built-in permission tags (`manage_catalog`, `manage_resources`, `manage_combos`, `manage_orders`) for granular staff delegation.

---

## Tech Stack

| Layer | Technologies & Libraries |
| --- | --- |
| **Frontend** | React 18, Vite, React Router 6, Tailwind CSS, Framer Motion, Axios, React Markdown, Remark GFM |
| **Backend** | Node.js (>=18), Express 4, MongoDB & Mongoose 8, GridFS |
| **AI & Search** | Google Gemini API (`@google/genai`), MongoDB Atlas Vector Search |
| **Document Processing** | Mammoth (DOCX), OfficeParser (PPTX), PDFKit (PDF generation), YouTube Transcript |
| **Authentication & Security** | JWT (jsonwebtoken), bcryptjs, Helmet, Express Rate Limit, CORS allowlisting |
| **Billing & Payments** | Razorpay Node SDK (UPI, Cards, NetBanking), Stripe (Legacy optional) |
| **Email & Delivery** | Nodemailer (SMTP), Brevo HTTP API integration |
| **Dev & Tooling** | ESLint 9 (Flat Config), Prettier, Nodemon, Node Test Runner, `dev.mjs` multi-runner |

---

## Project Directory & File Map

### Root & Documentation

```text
NoteGenie/
├── README.md                      # Comprehensive project documentation
├── PROJECT_EXPLAINED_HINGLISH.md  # Beginner-friendly Hinglish architecture guide
├── package.json                   # Root orchestrator scripts (client & server)
├── package-lock.json              # Root npm lockfile
├── dev.mjs                        # Dual dev server runner with automatic port conflict detection
├── start-dev.bat                  # One-click Windows development launcher
├── .env                           # Local environment secrets (gitignored)
├── .env.example                   # Master template for environment variables
├── render.yaml                    # Render backend deployment specification
├── docs/
│   ├── VECTOR_SEARCH_SETUP.md     # Atlas Vector Search index creation guide
│   └── academic-handbook.pdf      # Programmatically generated handbook sample
├── client/                        # React + Vite frontend application
└── server/                        # Express + MongoDB backend API
```

| File / Directory | Purpose |
| --- | --- |
| `README.md` | Primary technical manual and reference guide. |
| `PROJECT_EXPLAINED_HINGLISH.md` | Conceptual Hinglish guide explaining workflows for students and developers. |
| `package.json` | Top-level scripts for installing, running, seeding, and linting both apps. |
| `dev.mjs` | Spawns client & server concurrently, detects busy ports, and logs verified active URLs. |
| `start-dev.bat` | Windows batch file to initiate development environment. |
| `.env.example` | Complete reference list of environment keys with default placeholders. |
| `render.yaml` | Infrastructure configuration for deploying backend services to Render. |
| `docs/VECTOR_SEARCH_SETUP.md` | Detailed instructions on setting up MongoDB Atlas Vector Search. |
| `docs/academic-handbook.pdf` | Generated multi-page curriculum sample PDF created via PDFKit. |

---

### Client Structure (`client/`)

```text
client/
├── index.html                     # Vite HTML entry point
├── vite.config.js                 # Vite bundler configuration & local API proxy
├── tailwind.config.js             # Tailwind CSS typography, color palette, & themes
├── postcss.config.js              # PostCSS plugins configuration
├── eslint.config.js               # Frontend code analysis & ESLint rules
├── firebase.json                  # Firebase Hosting deployment settings
├── .env.example                   # Client-specific environment variable template
├── public/
│   ├── favicon.png                # Brand browser tab icon
│   ├── manifest.webmanifest       # PWA manifest metadata
│   ├── robots.txt                 # Search engine crawler permissions
│   ├── sitemap.xml                # SEO URL index
│   └── sw.js                      # Service worker for offline caching
└── src/
    ├── main.jsx                   # React DOM root and global context wrapper
    ├── App.jsx                    # Route switchboard, role guards & feature gates
    ├── index.css                  # Global Tailwind layers, design tokens, & animations
    ├── api/
    │   └── client.js              # Configured Axios HTTP client with auth interceptors
    ├── config/
    │   ├── detailLevel.js         # AI note depth and flashcard density presets
    │   ├── developer.js           # Admin constants & developer helpers
    │   ├── languages.js           # Supported multilingual output definitions
    │   └── uploadTypes.js         # Supported MIME types and file extensions
    ├── context/
    │   ├── AuthContext.jsx        # User state, JWT storage, permissions, & login methods
    │   ├── CartContext.jsx        # Shopping cart state, persistence, & checkout items
    │   ├── ConfirmContext.jsx     # Reusable confirmation dialog provider
    │   ├── ThemeContext.jsx       # Dark/Light mode and accent color state
    │   └── ToastContext.jsx       # Dynamic notification toast queue
    ├── hooks/
    │   └── useSpeech.js           # Browser SpeechSynthesis hook for document audio
    ├── lib/
    │   ├── razorpay.js            # Razorpay checkout script loader and modal trigger
    │   ├── recentlyViewed.js      # Client-only local browsing history manager
    │   ├── resourceVisuals.js     # Badge styles and icons for resource types
    │   ├── savedResources.js      # Wishlist / bookmark storage in localStorage
    │   ├── storeCategories.js     # Catalog category taxonomy metadata
    │   ├── storeConfig.js         # Storefront constants & WhatsApp URL generators
    │   └── useStorefront.js       # Store metadata hook (features, social, contact info)
    ├── utils/
    │   ├── objectId.js            # MongoDB ObjectId validation utilities
    │   ├── parseNoteSections.js   # Markdown content sectioning utility
    │   ├── printExport.jsx        # Formatted browser print and PDF export handlers
    │   ├── quota.js               # User usage quota calculation utilities
    │   ├── sourceMeta.jsx         # Source icons and labels for ingested materials
    │   └── textClean.js           # String formatting, word counts, and sanitization
    ├── components/
    │   ├── AdminLayout.jsx        # Admin navigation sidebar and shell
    │   ├── AdminStatCard.jsx      # Metrics card for admin dashboard
    │   ├── AdminTableToolbar.jsx  # Search, filter, and export controls for data tables
    │   ├── AudioPlayer.jsx        # Text-to-speech audio control bar
    │   ├── AuthShell.jsx          # Centered card layout for authentication pages
    │   ├── CommandPalette.jsx     # Quick keyboard navigation dialog (`Ctrl+K`)
    │   ├── Credit.jsx             # AI token / action balance indicator
    │   ├── EmailVerificationBanner.jsx # Warning banner for unverified accounts
    │   ├── ErrorBoundary.jsx      # React runtime crash boundary
    │   ├── FlashcardUI.jsx        # Interactive 3D flip card component
    │   ├── Flashcards.jsx         # Flashcard set reviewer and manager
    │   ├── FormField.jsx          # Accessible form input with validation errors
    │   ├── GenerationOverlay.jsx  # Fullscreen AI processing progress modal
    │   ├── InstallButton.jsx      # PWA install prompt button
    │   ├── Layout.jsx             # Authenticated student workspace layout
    │   ├── Logo.jsx               # SVG NoteGenie brand identity logo
    │   ├── MarkdownContent.jsx    # Styled Markdown renderer with math/code support
    │   ├── MarketingShell.jsx     # Shell wrapper for legal and informational pages
    │   ├── MindMap.jsx            # Interactive hierarchical SVG mind map
    │   ├── NotesReveal.jsx        # Section-by-section progressive study reader
    │   ├── NotesTOC.jsx           # Floating table of contents for long notes
    │   ├── OnboardingWizard.jsx   # Guided setup for new student accounts
    │   ├── OtpInput.jsx           # Auto-focusing 6-digit verification code input
    │   ├── StoreLayout.jsx        # Storefront navigation header, search bar & footer
    │   ├── TagInput.jsx           # Chip-based tag editor component
    │   ├── ThemePicker.jsx        # Theme accent color & light/dark mode switcher
    │   ├── TutorChat.jsx          # Streaming AI tutor chat interface
    │   ├── icons.jsx              # Comprehensive SVG icon registry
    │   ├── motion.jsx             # Framer Motion animation transition definitions
    │   ├── ui.jsx                 # Base UI atoms (Buttons, Badges, Modals, Loaders)
    │   ├── admin/
    │   │   └── CustomPlanForm.jsx # Custom subscription and pricing tier editor
    │   └── store/
    │       ├── ResourceCard.jsx   # Store product card with prices & free badges
    │       └── ResultsGrid.jsx    # Responsive grid layout for store listings
    └── pages/
        ├── Analytics.jsx          # Study performance, quiz scores, and streak graphs
        ├── Ask.jsx                # Cross-document global AI search interface
        ├── Billing.jsx            # Subscription plans, invoices, and purchase records
        ├── Catalog.jsx            # Legacy catalog redirect handler
        ├── Checkout.jsx           # Multi-item checkout and payment verification
        ├── CourseResources.jsx    # Subject-specific resource listings
        ├── Dashboard.jsx          # Student study desk and document management hub
        ├── DocumentView.jsx       # Note reader, flashcards, tutor chat, and mind map
        ├── ForgotPassword.jsx     # Password reset request form
        ├── Landing.jsx            # Standalone promotional landing page
        ├── Login.jsx              # User credentials sign-in form
        ├── MyDownloads.jsx        # Digital library of purchased academic materials
        ├── Pricing.jsx            # Public subscription plans and pricing table
        ├── Privacy.jsx            # Privacy policy document
        ├── Profile.jsx            # Account settings, password change, & data export
        ├── QuizView.jsx           # Interactive quiz taking and score report view
        ├── Refund.jsx             # Refund and billing policy document
        ├── Register.jsx           # New user registration initiating OTP flow
        ├── ResetPassword.jsx      # Password reset submission form
        ├── ResourceDetail.jsx     # Detailed product page with downloads & sample preview
        ├── Review.jsx             # Spaced repetition daily review queue
        ├── ShareView.jsx          # Public view for shared document tokens
        ├── Terms.jsx              # Terms of service document
        ├── Upload.jsx             # Multi-format document ingestion interface
        ├── VerifyEmail.jsx        # 6-digit OTP verification screen
        ├── WorkspaceDetail.jsx    # Group workspace file browser and member list
        ├── Workspaces.jsx         # Workspace overview and creation dialog
        ├── admin/
        │   ├── AdminBilling.jsx   # Plan creation and payment gateway settings
        │   ├── AdminCatalog.jsx   # University, program, and course taxonomy editor
        │   ├── AdminCombos.jsx    # Combo package bundling and pricing manager
        │   ├── AdminContent.jsx   # Document, quiz, and chat message moderation
        │   ├── AdminOrderDetail.jsx # Order inspection, token reset, & shipping status
        │   ├── AdminOrders.jsx    # Store transaction log and fulfillment dashboard
        │   ├── AdminOverview.jsx  # System health, revenue, and usage analytics
        │   ├── AdminResources.jsx # Store resource file uploader and editor
        │   ├── AdminSettings.jsx  # API keys, feature toggles, and system themes
        │   ├── AdminUsage.jsx     # AI token consumption and cost reports
        │   ├── AdminUserDetail.jsx # User profile inspector and role editor
        │   └── AdminUsers.jsx     # User management and access control table
        └── store/
            ├── About.jsx          # About the academic store
            ├── Cart.jsx           # Shopping cart manager and total calculation
            ├── ComboDetail.jsx    # Bundle overview with included resources
            ├── CombosList.jsx     # Catalog of discount combo packs
            ├── Contact.jsx        # Store contact form and WhatsApp help link
            ├── FAQ.jsx            # Frequently asked questions for students
            ├── HowToBuy.jsx       # Illustrated guide on purchasing and downloading
            ├── StoreCategory.jsx  # Category-filtered resource listings
            ├── StoreCourse.jsx    # Course-specific study materials view
            ├── StoreHome.jsx      # Main store landing with search and curated strips
            ├── StoreSearch.jsx    # Store search results with price/type filters
            └── Support.jsx        # Help desk and student assistance directory
```

---

### Server Structure (`server/`)

```text
server/
├── package.json                   # Backend dependencies and execution scripts
├── package-lock.json              # Backend npm lockfile
├── eslint.config.js               # Backend code linting rules
├── tests/
│   └── api.test.js                # Core unit tests (pricing, chunking, retry, etc.)
└── src/
    ├── server.js                  # Express initialization, middleware, routes, & /api/health
    ├── config/
    │   ├── academicSample.js      # Seed dataset for courses, programs, and assignments
    │   ├── db.js                  # MongoDB Mongoose connection and reconnect logic
    │   ├── detailLevel.js         # Note generation depth and card count heuristics
    │   ├── env.js                 # Environment variable validation & centralized exports
    │   ├── languages.js           # Supported translation and output languages
    │   ├── observability.js       # HTTP request logging and error monitoring
    │   ├── permissions.js         # Staff granular permission keys and descriptions
    │   ├── plans.js               # Plan tiers, quota ceilings, and feature matrices
    │   ├── sampleDocument.js      # Mock demo document content for fast evaluation
    │   └── uploadTypes.js         # MIME types, file size caps, and storage options
    ├── controllers/
    │   ├── adminController.js     # Admin metrics, users, keys, settings, and logs
    │   ├── authController.js      # Register, OTP verify, login, password reset, and profile
    │   ├── billingController.js   # Razorpay/Stripe subscription and transaction handling
    │   ├── catalogController.js   # Public universities, programs, and course browsing
    │   ├── comboController.js     # Store combo bundle CRUD and calculations
    │   ├── documentController.js  # Document parsing, generation, updates, and shares
    │   ├── marketplaceController.js # Store searches, filters, and recommendation logic
    │   ├── quizController.js      # AI quiz generation, submission, and grading
    │   ├── resourceController.js  # Store material upload, metadata, and token download
    │   ├── shareController.js     # Public shared document lookup
    │   ├── tutorController.js     # Streaming AI tutor chat and message history
    │   └── workspaceController.js # Workspace creation, membership, and document links
    ├── middleware/
    │   ├── aiEnabled.js           # Checks if AI service is configured before requests
    │   ├── aiRateLimit.js         # Dynamic rate limiter for expensive AI endpoints
    │   ├── auth.js                # JWT verification, user resolution, and role checking
    │   ├── authRateLimit.js       # Strict limiter for login/register brute-force prevention
    │   ├── errorHandler.js        # Central JSON error response formatter
    │   ├── quota.js               # Enforces user subscription limits on actions
    │   ├── requireFeature.js      # Enforces admin feature toggles with 30s cache
    │   ├── upload.js              # Multer configuration for student study documents
    │   └── uploadResource.js      # Multer configuration for store catalog uploads
    ├── models/
    │   ├── AdminAuditLog.js       # Records admin administrative actions
    │   ├── ApiUsage.js            # Tracks Gemini API token consumption and costs
    │   ├── ChatMessage.js         # Persists tutor dialogue and prompt history
    │   ├── Combo.js               # Store combo package schema
    │   ├── Course.js              # Academic course code and metadata schema
    │   ├── Document.js            # Ingested study document and generated notes schema
    │   ├── DocumentChunk.js       # Vector embeddings and chunks for RAG search
    │   ├── DownloadLog.js         # Audit log for every resource download attempt
    │   ├── PaymentEvent.js        # Webhook and payment verification log
    │   ├── PendingSignup.js       # Unverified user registration with OTP & TTL index
    │   ├── Program.js             # University degree program schema
    │   ├── Purchase.js            # User store purchases and secure download tokens
    │   ├── Quiz.js                # Generated quiz questions, choices, and answers
    │   ├── QuizAttempt.js         # Student quiz responses and score breakdown
    │   ├── Resource.js            # Store product (digital/physical) catalog item
    │   ├── Settings.js            # System configuration, feature flags, and encrypted keys
    │   ├── StudyActivity.js       # Daily student engagement records for streaks
    │   ├── University.js          # Academic institution schema
    │   ├── User.js                # Authenticated user account and quota tracker
    │   └── Workspace.js           # Collaborative student group folder schema
    ├── routes/
    │   ├── admin.js               # Administrative endpoints
    │   ├── auth.js                # User authentication & OTP endpoints
    │   ├── billing.js             # Subscriptions and webhooks
    │   ├── catalog.js             # Storefront browsing, orders, and downloads
    │   ├── documents.js           # Document processing and flashcard routes
    │   ├── quiz.js                # Quiz generation and submission
    │   ├── share.js               # Public tokenized document preview
    │   ├── tutor.js               # AI tutor chat routes (gated by `askAi` feature)
    │   └── workspaces.js          # Workspace management (gated by `workspaces` feature)
    ├── scripts/
    │   ├── addMissingTypes.js     # Migration script for legacy store resources
    │   ├── embedBackfill.js       # Generates vector embeddings for existing documents
    │   ├── generateHandbook.js    # Compiles `docs/academic-handbook.pdf` via PDFKit
    │   ├── mixPricing.js          # Updates test database items with mixed free/paid prices
    │   └── seedData.js            # Seeds admin, demo customer, universities, and sample PDFs
    ├── services/
    │   ├── adminAudit.js          # Helper to log admin actions
    │   ├── billingPricing.js      # Plan price resolver (database settings with env fallbacks)
    │   ├── documentGeneration.js  # Coordinates note, flashcard, and summary generation
    │   ├── email.js               # Dispatches OTP and password reset emails via SMTP/Brevo
    │   ├── fileExtractor.js       # Extracts text from uploaded PDF, DOCX, PPTX, and TXT
    │   ├── fileStorage.js         # Manages GridFS and filesystem storage paths
    │   ├── gemini.js              # Google Gemini API connector with multi-model fallback
    │   ├── geminiHelpers.js       # JSON parsing, error classification, and exponential retry
    │   ├── generationOrchestrator.js # Multi-step AI pipeline with retry recovery
    │   ├── handbookPdf.js         # PDFKit document generator for academic handbooks
    │   ├── keyBalancer.js         # Load balances requests across multiple Gemini API keys
    │   ├── keyCrypto.js           # AES-256-GCM encryption/decryption for stored API keys
    │   ├── linkExtractor.js       # Extracts clean article text and YouTube transcripts
    │   ├── planCatalog.js         # Defines default subscription limits and features
    │   ├── planExpiry.js          # Automated plan downgrade and expiration handler
    │   ├── rag.js                 # Vector chunk embedding and hybrid retrieval engine
    │   ├── razorpay.js            # Razorpay order generation and signature verification
    │   ├── retrieval.js           # Lexical keyword retrieval for document context
    │   ├── spacedRepetition.js    # SuperMemo SM-2 calculation engine for flashcards
    │   ├── stripe.js              # Legacy Stripe checkout and webhook helpers
    │   ├── studyStreak.js         # Calculates daily study streaks and goals
    │   └── workspaceAccess.js     # Evaluates permissions for workspace documents
    └── utils/
        ├── dateKey.js             # Formats local dates (`YYYY-MM-DD`) for streak tracking
        ├── documentTags.js        # Normalizes and cleans document tags
        ├── notesChunk.js          # Splits large documents into manageable AI chunks
        ├── objectId.js            # Validates MongoDB ObjectIds
        ├── parseNoteSections.js   # Splits Markdown notes into structured heading sections
        └── textClean.js           # Cleans extracted text and removes noise
```

---

## Installation & Setup

### Prerequisites
- **Node.js**: `v18.0.0` or higher (`node -v`)
- **NPM**: `v9.0.0` or higher (`npm -v`)
- **MongoDB**: MongoDB Atlas Cluster or local MongoDB instance (`v6.0+`)
- **Google Gemini API Key**: Free key from [Google AI Studio](https://aistudio.google.com/)

---

### Step-by-Step Local Setup

#### 1. Clone the repository
```bash
git clone https://github.com/zaid154/NoteGenie.git
cd NoteGenie
```

#### 2. Install all dependencies
Installs packages for root, client, and server in one command:
```bash
npm run install:all
```

#### 3. Configure environment variables
Copy `.env.example` to `.env` in the root folder:

```powershell
# Windows
copy .env.example .env

# macOS / Linux / Git Bash
cp .env.example .env
```

Open `.env` and configure the essential variables:
- `MONGO_URI`: Your MongoDB Atlas connection URI.
- `JWT_SECRET`: A secure random 32+ character string.
- `ENCRYPTION_SECRET`: A secure random 32+ character string (for encrypting API keys at rest).
- `GEMINI_API_KEY`: Your Google Gemini API key.
- `SMTP_*` or `BREVO_API_KEY`: Required for sending OTP signup emails.

Generate secure random secrets easily via Node:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### 4. Seed database with initial catalog & accounts
Purges all old seeded collections (users, universities, programs, courses, resources, combos, orders, documents, quizzes, and chat messages) and populates a clean catalog with a single admin account (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`):
- **Admin**: `zaidm1323@gmail.com` / `zaid@9999201255`
- **Customer**: `user@shop.com` / `User@123` (or `USER_EMAIL` / `USER_PASSWORD` in `server/.env`)

```bash
npm run seed
```

#### 5. (Optional) Generate handbook sample & backfill embeddings
```bash
# Generate docs/academic-handbook.pdf
npm run handbook --prefix server

# Backfill vector embeddings for existing catalog items
npm run embed:backfill --prefix server
```

#### 6. Start the development environment
Runs both Express backend and Vite client concurrently using `dev.mjs`:
```bash
npm run dev
```

The terminal will display the verified active URLs:
- **Client**: `http://localhost:3000` (or `http://localhost:5173`)
- **Backend API**: `http://localhost:5001` (or `http://localhost:5000`)
- **API Health**: `http://localhost:5001/api/health`

---

### Available NPM Scripts

| Command | Working |
| --- | --- |
| `npm run install:all` | Installs dependencies in both `client/` and `server/`. |
| `npm run dev` | Runs client and server concurrently via `dev.mjs` with port conflict recovery. |
| `npm run server` | Starts only the Express backend with `nodemon` auto-reloading. |
| `npm run client` | Starts only the Vite frontend development server. |
| `npm run seed` | Seeds database with admin/demo accounts, catalog taxonomy, and sample resources. |
| `npm run seed:data` | Alias for `npm run seed`. |
| `npm run handbook --prefix server` | Generates sample academic handbook PDF in `docs/academic-handbook.pdf`. |
| `npm run embed:backfill --prefix server` | Generates Gemini vector embeddings for all documents and store resources. |
| `npm test --prefix server` | Runs backend unit and integration test suite using Node Test Runner. |
| `npm run lint` | Runs ESLint across both frontend and backend codebases. |
| `npm run format --prefix client` | Formats all frontend JS, JSX, and CSS files via Prettier. |
| `npm run format --prefix server` | Formats all backend JS files via Prettier. |
| `npm run build --prefix client` | Compiles optimized production bundle of the React client. |
| `npm run preview --prefix client` | Previews the compiled client production bundle locally. |
| `npm run deploy --prefix client` | Builds client and deploys to Firebase Hosting. |

---

## Environment Variables Reference

### Server Core

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | Express server port. |
| `CLIENT_PORT` | No | `5173` | Client port hint used during dev orchestration. |
| `NODE_ENV` | No | `development` | Set to `production` for strict validation, security headers, and caching. |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated list of allowed frontend origins for CORS and links. |
| `MONGO_URI` | **Yes** | — | MongoDB Atlas connection string. Server will fail fast on startup if missing. |
| `JWT_SECRET` | **Yes** | — | Secret key for signing user JWT tokens (minimum 32 characters). |
| `JWT_EXPIRES_IN` | No | `7d` | Lifetime of issued authentication tokens. |

### AI / Google Gemini

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | — | Primary Gemini API key (can also be saved via Admin Settings). |
| `GEMINI_API_KEYS` | No | — | Comma-separated pool of extra Gemini keys for automated load balancing. |
| `GEMINI_MODEL` | No | `gemini-3.5-flash` | Gemini model name used for generation and embeddings. |
| `ENCRYPTION_SECRET` | No | — | AES secret used to encrypt API keys stored in MongoDB. |
| `AI_RATE_LIMIT_MAX` | No | `120` | Maximum allowed AI generation requests per rate-limit window. |
| `AI_RATE_LIMIT_WINDOW_MIN` | No | `15` | Rate-limit time window in minutes. |
| `RAG_ENABLED` | No | `true` | Enable/disable vector search RAG for tutor and ask features. |
| `RAG_VECTOR_INDEX` | No | `vector_index` | Name of the Atlas Vector Search index configured on `documentchunks`. |

### Email & OTP (SMTP / Brevo)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `SMTP_HOST` | No | — | SMTP server hostname (e.g. `smtp.gmail.com`). |
| `SMTP_PORT` | No | `587` | SMTP server port (`587` for TLS, `465` for SSL). |
| `SMTP_SECURE` | No | `false` | Explicitly force SSL (`true`/`false`). Unset lets Nodemailer infer. |
| `SMTP_USER` | No | — | SMTP username / email address. |
| `SMTP_PASS` | No | — | SMTP password or Google App Password. |
| `EMAIL_FROM` | No | `NoteGenie <noreply@notegenie.com>` | Sender name and address for system emails. |
| `BREVO_API_KEY` | No | — | Brevo HTTP API key (used as a direct fallback if SMTP ports are blocked). |
| `OTP_LENGTH` | No | `6` | Length of verification code digits. |
| `OTP_EXPIRES_MIN` | No | `10` | Expiration window for signup OTP codes in minutes. |

### Payments & Billing (Razorpay / Stripe)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `RAZORPAY_KEY_ID` | No | — | Razorpay Public Key ID. |
| `RAZORPAY_KEY_SECRET` | No | — | Razorpay Secret Key. |
| `RAZORPAY_PRO_AMOUNT` | No | `74900` | Default price for Pro Plan in paise (₹749.00) if not set in Admin UI. |
| `RAZORPAY_TEAM_AMOUNT` | No | `249900` | Default price for Team Plan in paise (₹2,499.00) if not set in Admin UI. |
| `STRIPE_SECRET_KEY` | No | — | Legacy Stripe Secret Key. |
| `STRIPE_WEBHOOK_SECRET` | No | — | Legacy Stripe Webhook signing secret. |
| `STRIPE_PRICE_PRO` | No | — | Legacy Stripe Pro Price ID. |
| `STRIPE_PRICE_TEAM` | No | — | Legacy Stripe Team Price ID. |

### Storefront Contact & Social Fallbacks

*Note: Values configured in **Admin → Settings → Storefront** take precedence over environment variables.*

| Variable | Default | Description |
| --- | --- | --- |
| `SUPPORT_EMAIL` | `""` | Support contact email displayed on public pages and footer. |
| `WHATSAPP_NUMBER` | `""` | Phone number for WhatsApp student assistance (E.164 digits without `+`). |
| `SOCIAL_INSTAGRAM` | `""` | Instagram profile URL for store footer. |
| `SOCIAL_FACEBOOK` | `""` | Facebook page URL for store footer. |
| `SOCIAL_YOUTUBE` | `""` | YouTube channel URL for store footer. |
| `SOCIAL_TELEGRAM` | `""` | Telegram community link for store footer. |

### Client-side Env (`client/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `"/api"` | Full backend API URL when hosted on a different domain/origin. |
| `VITE_WHATSAPP_NUMBER` | — | Fallback WhatsApp number used if API metadata is unreachable. |
| `VITE_SUPPORT_EMAIL` | — | Fallback support email used if API metadata is unreachable. |

---

## Frontend Routing Architecture

All application routes are defined in [`client/src/App.jsx`](./client/src/App.jsx).

```text
/ (StoreLayout)
├── / .................................... Public Academic Store Home
├── /store ............................... Store Home (alias)
├── /store/search ........................ Search results & category filters
├── /store/cart .......................... Shopping cart & checkout launcher
├── /store/combos ........................ Discount combo bundles catalog
├── /store/combos/:id .................... Combo pack details & included items
├── /store/course/:id .................... Subject-specific resources
├── /store/how-to-buy .................... Purchasing guide & instructions
├── /store/:category ..................... Category page (assignments, papers, books)
├── /resources/:id ....................... Resource detail, download & preview
├── /pricing ............................. Subscription & membership plans
├── /checkout ............................ Protected order payment screen
├── /login, /register, /verify-email ..... Authentication flow
├── /about, /faq, /contact, /support ..... Informational & support pages
├── /terms, /privacy, /refund ............ Legal & billing policies
└── /share/:token ........................ Read-only shared study document

/app (Layout - Authenticated Student Workspace)
├── /app ................................. Student Desk / Dashboard
├── /upload .............................. Ingest documents (Feature: 'upload')
├── /review .............................. Spaced repetition flashcard queue
├── /ask ................................. Cross-document AI search (Feature: 'askAi')
├── /document/:id ........................ Document notes, mind map & audio mode
├── /quiz/:id ............................ AI Quiz attempt & scoring
├── /analytics ........................... Study metrics & streaks (Feature: 'analytics')
├── /workspaces .......................... Study workspaces (Feature: 'workspaces')
├── /workspaces/:id ...................... Specific workspace view
├── /profile ............................. Profile & account settings
├── /billing ............................. Subscription & purchase history (Feature: 'billing')
└── /my-downloads ........................ Permanent digital library

/admin (AdminLayout - Protected Staff/Admin Console)
├── /admin ............................... Admin dashboard overview
├── /admin/usage ......................... AI token usage & cost analytics
├── /admin/users ......................... User management & role control
├── /admin/users/:id ..................... Detailed user inspector
├── /admin/catalog/:section .............. Universities, programs & courses manager
├── /admin/resources ..................... Store catalog uploads & management
├── /admin/combos ........................ Combo bundles manager
├── /admin/orders ........................ Store orders & fulfillment
├── /admin/orders/:id .................... Order inspector & token regenerator
├── /admin/content/:section .............. Document, quiz, & chat moderation
├── /admin/billing/:section .............. Custom plans & pricing config
└── /admin/settings/:section ............. Feature flags, themes & API keys
```

---

## Backend API Endpoints

### Health & Observability
- `GET /api/health` — Returns server uptime and MongoDB connection state.

### Authentication & Account (`/api/auth`)
- `POST /api/auth/register` — Validates inputs, creates `PendingSignup`, and dispatches 6-digit OTP email.
- `POST /api/auth/verify-email` — Verifies OTP, provisions real `User`, and returns JWT token.
- `POST /api/auth/resend-verification` — Public endpoint with 45s cooldown to resend OTP.
- `POST /api/auth/login` — Authenticates email/password and returns user profile & token.
- `POST /api/auth/forgot-password` — Dispatches password reset email token.
- `POST /api/auth/reset-password` — Validates reset token and sets new password.
- `GET /api/auth/me` — Returns current authenticated user state and usage counters.
- `PUT /api/auth/profile` — Updates user profile preferences.
- `PUT /api/auth/password` — Updates account password.
- `DELETE /api/auth/account` — Permanently deletes user account and cascading data.

### Storefront & Marketplace (`/api/catalog`)
- `GET /api/catalog/storefront` — Public metadata (active feature flags, theme presets, WhatsApp/social links).
- `GET /api/catalog/universities` — List universities and institutions.
- `GET /api/catalog/universities/:id/programs` — List programs under a university.
- `GET /api/catalog/programs/flat` — Flat list of all degree programs.
- `GET /api/catalog/programs/:id/courses` — Courses belonging to a program.
- `GET /api/catalog/resources` — Search resources (`sort=popular|latest|price_low|price_high|free_first`, `price=free|paid`).
- `GET /api/catalog/resources/:id` — Single resource metadata and preview info.
- `GET /api/catalog/combos` — List of combo bundles.
- `GET /api/catalog/combos/:id` — Combo package details with bundled resources.
- `POST /api/catalog/resources/order` — Create Razorpay order for single resource purchase.
- `POST /api/catalog/resources/verify` — Verify payment signature and issue download token.
- `POST /api/catalog/cart/order` — Create multi-item Razorpay order for cart items.
- `POST /api/catalog/cart/verify` — Verify multi-item cart payment and generate download access.
- `GET /api/catalog/me/purchases` — User purchased resources and order history.
- `GET /api/catalog/download/:token` — Secure, token-verified file stream with download limits and logging.

### Document Processing & Notes (`/api/documents`)
- `POST /api/documents/upload` & `/upload/stream` — Upload PDF/Word/PPTX/TXT and generate notes.
- `POST /api/documents/link` & `/link/stream` — Scrape web article or YouTube transcript and generate notes.
- `POST /api/documents/text` & `/text/stream` — Ingest raw text and generate notes.
- `GET /api/documents` — List user documents with search, tags, and pagination.
- `GET /api/documents/:id` — Full document notes, flashcards, and metadata.
- `PATCH /api/documents/:id/meta` — Update document title, tags, or folder.
- `PATCH /api/documents/:id/workspace` — Move document to a shared workspace.
- `POST /api/documents/:id/share` — Generate or revoke public share token.
- `POST /api/documents/:id/flashcards/generate` — Generate AI flashcards for document.
- `POST /api/documents/:id/flashcards/:cardId/rate` — Submit SM-2 spaced repetition rating.
- `POST /api/documents/:id/regenerate` — Regenerate notes with custom detail depth.
- `DELETE /api/documents/:id` — Delete document, chunks, and associated quizzes.

### AI Quiz Engine (`/api/quiz`)
- `POST /api/quiz/document/:documentId` — Generate multiple-choice quiz from document content.
- `GET /api/quiz/:id` — Fetch quiz questions (without answers until submitted).
- `POST /api/quiz/:id/submit` — Submit quiz answers, calculate score, and return explanations.
- `GET /api/quiz/analytics/overview` — Aggregated quiz performance, history, and streaks.

### AI Tutor & Global Ask (`/api/tutor`)
*Protected by `requireFeature('askAi')`.*
- `POST /api/tutor/:documentId` — Streaming AI tutor dialogue grounded in specific document context.
- `GET /api/tutor/:documentId/history` — Fetch chat message history for document.
- `DELETE /api/tutor/:documentId/history` — Clear document chat history.
- `POST /api/tutor/global` — Streaming global AI assistant using Vector RAG across all user documents.
- `GET /api/tutor/global/history` — Fetch global tutor chat history.
- `DELETE /api/tutor/global/history` — Clear global chat history.

### Study Workspaces (`/api/workspaces`)
*Protected by `requireFeature('workspaces')`.*
- `GET /api/workspaces` — List user workspaces.
- `POST /api/workspaces` — Create new workspace.
- `POST /api/workspaces/join` — Join workspace using invite code.
- `GET /api/workspaces/:id` — Fetch workspace details, members, and documents.
- `PATCH /api/workspaces/:id` — Update workspace name or description.
- `DELETE /api/workspaces/:id` — Delete workspace.
- `POST /api/workspaces/:id/regenerate-code` — Generate new invite join code.
- `DELETE /api/workspaces/:id/members/:userId` — Remove member from workspace.

### Subscriptions & Billing (`/api/billing`)
- `GET /api/billing/public-config` — Available public subscription tiers and pricing.
- `GET /api/billing/status` — Current user subscription plan and renewal status.
- `GET /api/billing/usage` — Monthly quota consumption breakdown.
- `POST /api/billing/create-order` — Create Razorpay plan upgrade order.
- `POST /api/billing/verify-payment` — Confirm payment signature and upgrade account tier.

### Admin Console (`/api/admin`)
- `GET /api/admin/overview` — High-level platform statistics, signups, and sales metrics.
- `GET /api/admin/users` & `GET /api/admin/users/:id` — User directory and profile management.
- `PATCH /api/admin/users/:id/role` — Update user permissions and staff roles.
- `GET /api/admin/catalog` & CRUD endpoints — Taxonomy management for universities, programs, and courses.
- `GET /api/admin/resources` & CRUD — Manage store resources, price models, and physical product stocks.
- `GET /api/admin/combos` & CRUD — Manage combo packages and bundle discounts.
- `GET /api/admin/orders` & `GET /api/admin/orders/:id` — Transaction log, token regenerator, and courier updates.
- `GET /api/admin/settings` & `PUT /api/admin/settings` — Configure feature toggles, theme presets, and API keys.
- `GET /api/admin/usage` — Token usage logs and AI operational expenditure.
- `GET /api/admin/audit` — Immutable log of all administrative actions.

---

## Database Collections & Models

All Mongoose models map to lowercased, pluralized collection names in MongoDB:

| Model File | Collection Name | Purpose | Key Indexes & Features |
| --- | --- | --- | --- |
| `User.js` | `users` | User credentials, roles, plan tiers, and quota limits. | Unique `email`, role flags (`user`, `staff`, `admin`). |
| `PendingSignup.js` | `pendingsignups` | Unverified registrations holding hashed OTPs. | **TTL index** on `expiresAt` (auto-deletes after 24h). |
| `University.js` | `universities` | Educational institutions and boards. | Unique `code` and `slug`. |
| `Program.js` | `programs` | Degrees and diplomas (BCA, MCA, MBA, etc.). | Indexed by `universityId` and `code`. |
| `Course.js` | `courses` | Subject course units and semester mappings. | Indexed by `programId` and `code`. |
| `Resource.js` | `resources` | Digital and physical store catalog products. | Full-text search index, filters on `productType`, `priceType`. |
| `Combo.js` | `combos` | Bundled product packages with discount pricing. | References array of `Resource` IDs. |
| `Purchase.js` | `purchases` | Order transaction records and download access grants. | Unique `downloadToken`, indexed by `userId` and `paymentStatus`. |
| `DownloadLog.js` | `downloadlogs` | Real-time audit log of file download attempts. | Records IP, user-agent, token, and timestamp. |
| `Document.js` | `documents` | Ingested student study documents and AI notes. | Compound index on `userId` + `createdAt`. |
| `DocumentChunk.js` | `documentchunks` | Chunked text embeddings for Vector RAG search. | MongoDB Atlas **Vector Search Index** on `embedding`. |
| `Quiz.js` | `quizzes` | AI-generated quiz questions and correct options. | References `documentId` and `userId`. |
| `QuizAttempt.js` | `quizattempts` | User quiz submissions and scoring logs. | Indexed by `userId` and `quizId`. |
| `ChatMessage.js` | `chatmessages` | Contextual AI tutor conversation history. | Compound index on `userId` + `documentId`. |
| `StudyActivity.js` | `studyactivities` | Daily engagement tracking for streak calculation. | Compound unique index on `userId` + `dateKey`. |
| `Workspace.js` | `workspaces` | Collaborative shared study folders. | Unique `joinCode`, references members list. |
| `Settings.js` | `settings` | System-wide feature toggles, themes, and API keys. | Encrypted storage for sensitive credentials. |
| `ApiUsage.js` | `apiusages` | Granular AI request token and cost ledger. | Indexed by `userId`, `model`, and `createdAt`. |
| `PaymentEvent.js` | `paymentevents` | Gateway webhook payload log. | Tracks external payment IDs and verification status. |
| `AdminAuditLog.js` | `adminauditlogs` | Audit trail of administrative modifications. | Indexed by `actorId` and `action`. |

---

## Security & Robustness Measures

- **Zero Junk Database Policy**: Accounts are created only after verifying a cryptographically hashed 6-digit numeric OTP sent via email. Abandoned signups are purged automatically via MongoDB TTL indexes.
- **SSRF Protection in Link Extraction**: The web scraper resolves DNS hostnames before fetching, blocking requests to `localhost`, link-local (`169.254.169.254`), and private RFC 1918 IP addresses.
- **Binary Magic-Byte Inspection**: File upload handlers inspect leading file magic bytes (e.g. `%PDF-` for PDFs) rather than relying solely on client-supplied MIME headers.
- **Dynamic Multi-Key Failover**: Gemini API requests are distributed across multiple keys. If a key encounters rate limits or quota depletion, requests automatically fail over with exponential backoff.
- **Encrypted Secrets at Rest**: Administrator-configured Gemini keys and secrets stored in MongoDB are encrypted using AES-256-GCM.
- **Hardened Security Headers**: Express app utilizes `helmet` for secure HTTP headers and strictly limits CORS to allowlisted frontend domains (`CLIENT_URL`).
- **Granular Rate Limiting**: Dedicated rate limiters protect authentication endpoints (`authRateLimit.js`) and expensive generative AI operations (`aiRateLimit.js`).

---

## Testing & Payment Simulation

### 1. Run Automated Test Suite
Backend unit tests covering spaced repetition, large notes chunking, model fallbacks, retry orchestrators, and retrieval:
```bash
npm test --prefix server
```

### 2. Simulating Razorpay Checkout in Test Mode
When using Razorpay Test Key IDs (`rzp_test_...`):

- **UPI Payments**:
  - Success: `success@razorpay`
  - Failure: `failure@razorpay`
- **Test Cards**:

| Network | Card Number | Expiry | CVV |
| --- | --- | --- | --- |
| **Visa** | `4111 1111 1111 1111` | Any future MM/YY | Any 3 digits |
| **Mastercard** | `5267 3181 8797 5449` | Any future MM/YY | Any 3 digits |

---

## Troubleshooting & FAQ

### Port Conflicts on Local Machine
By default, `dev.mjs` checks port availability and assigns the next free port automatically. If you wish to manually terminate a hanging port process:

```powershell
# Windows
netstat -ano | findstr ":5000"
netstat -ano | findstr ":5001"
taskkill /PID <PID> /F
```

### "This feature is currently unavailable"
- Log into the **Admin Panel** (`/admin`).
- Navigate to **Settings → Features**.
- Ensure the corresponding feature flag (`upload`, `askAi`, `analytics`, `billing`, `store`, or `workspaces`) is toggled **ON**.

### Emails / OTP Not Arriving
- Verify your SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) in `.env`.
- If using Gmail, generate an **App Password** from Google Account Security settings.
- If deployed on hosting providers blocking port 587/465 (e.g. Render free tier), configure `BREVO_API_KEY` in `.env` for direct HTTP email delivery.

### MongoDB Atlas Connection Issues
- Ensure `MONGO_URI` in `.env` is correctly formatted and does not contain `<user>` or `<password>` placeholders.
- In MongoDB Atlas, go to **Network Access** and verify that your current IP address (or `0.0.0.0/0` for production) is added to the IP Access List.

---

## Deployment Guide

### Backend Deployment (e.g. Render)
1. Link your repository to **Render** and create a new **Web Service**.
2. Select **Root Directory**: `server`.
3. Set **Build Command**: `npm install`.
4. Set **Start Command**: `npm start`.
5. Add all required environment variables in the Render Dashboard (`NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ENCRYPTION_SECRET`, `GEMINI_API_KEY`, etc.).

### Frontend Deployment (e.g. Firebase Hosting / Vercel)
1. Configure client environment variable:
   ```text
   VITE_API_URL=https://your-backend-domain.com/api
   ```
2. Build optimized static assets:
   ```bash
   npm run build --prefix client
   ```
3. Deploy to Firebase:
   ```bash
   npm run deploy --prefix client
   ```

---

## License

This project is licensed under the [MIT License](LICENSE).
