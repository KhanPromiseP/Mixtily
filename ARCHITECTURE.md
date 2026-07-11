# Mixtily: Opportunities Ecosystem — Master Architecture Document

> **Version:** 1.0  
> **Last Updated:** 2026-07-10  
> **Status:** Reference Document — All implementation phases shall follow this spec

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Data Model & Prisma Schema](#2-data-model--prisma-schema)
3. [Authentication & Identity System](#3-authentication--identity-system)
4. [Role Management & RBAC](#4-role-management--rbac)
5. [Conversational Onboarding](#5-conversational-onboarding)
6. [Provider System & Organizations](#6-provider-system--organizations)
7. [Campaign & Coin Economy](#7-campaign--coin-economy)
8. [Application System & Form Builder](#8-application-system--form-builder)
9. [AI Copilot System](#9-ai-copilot-system)
10. [Workspace System](#10-workspace-system)
11. [Notification System](#11-notification-system)
12. [Opportunity Hubs](#12-opportunity-hubs)
13. [tRPC Router Architecture](#13-trpc-router-architecture)
14. [Frontend Architecture](#14-frontend-architecture)
15. [Implementation Phases](#15-implementation-phases)

---

## 1. System Overview

### 1.1 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js 22+, TypeScript 5.9 |
| **Backend Framework** | Express 4, tRPC v11 |
| **Database** | PostgreSQL (via Prisma 7 ORM) |
| **Frontend** | React 19, Vite 7, wouter routing |
| **Styling** | Tailwind CSS 4, Radix UI primitives, Framer Motion |
| **AI** | ai-providers / OpenAI-compatible LLM |
| **Auth** | JWT (jose), bcryptjs, Google OAuth |
| **State** | TanStack React Query 5 |
| **Payments** | fapshi, paddle, Stripe (future integration) |
| **File Storage** | AWS S3 (via @aws-sdk/client-s3) |

### 1.2 Architectural Principles

1. **Single Account, Multiple Roles** — One user can be Seeker + Provider + Admin seamlessly
2. **Role-Based Access Control (RBAC)** — Permissions are granular, extensible, decoupled from roles
3. **AI-First** — Every feature has an AI Copilot layer
4. **Polymorphic Opportunity Types** — New opportunity types added without schema changes
5. **Coin Economy** — Flexible monetization for providers, subscription for seekers
6. **Modular & Extensible** — Each domain is a pluggable module
7. **Progressive Disclosure** — Start simple, reveal complexity when needed

---

## 2. Data Model & Prisma Schema

### 2.1 New Enum Types

```prisma
enum Role {
  user        // Basic authenticated user (legacy)
  seeker      // Primary role for opportunity seekers
  provider    // Can create opportunities
  org_admin   // Manages organization
  org_member  // Member within an organization
  moderator   // Content moderator
  admin       // Platform administrator
}

enum ProviderType {
  individual
  organization
}

enum ApplicationMethod {
  external_link     // Redirect to external URL
  platform_form     // Apply on platform
  resume_only       // Submit resume/CV
  custom_form       // Use custom form builder
  multi_stage       // Multi-step application workflow
  invitation_only   // By invite only
}

enum CampaignType {
  standard
  featured
  homepage_promotion
  ai_recommendation_boost
  email_campaign
  push_notification
  newsletter
  regional_promotion
  country_promotion
  category_promotion
  sponsored_placement
  all
}

enum CampaignStatus {
  draft
  active
  paused
  completed
  cancelled
}

enum CoinTransactionType {
  purchase
  publish_opportunity
  feature_opportunity
  campaign_spend
  email_broadcast
  push_notification
  ai_content_generation
  ai_campaign_optimization
  refund
  admin_adjustment
}

enum NotificationType {
  in_app
  email
  push
}

enum NotificationCategory {
  deadline_reminder
  application_update
  new_match
  campaign_update
  announcement
  message
  system
  provider_invitation
  verification
}

enum ApplicationStatus {
  draft
  submitted
  under_review
  shortlisted
  interviewed
  accepted
  rejected
  withdrawn
  waitlisted
}

enum HubMemberRole {
  follower
  applicant
  member
  organizer
}

// Opportunity Categories as a table (instead of enum — extensible)
model OpportunityCategory {
  id          Int      @id @default(autoincrement())
  slug        String   @unique
  name        String
  description String?
  icon        String?
  parentId    Int?     // Support subcategories
  parent      OpportunityCategory? @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    OpportunityCategory[] @relation("CategoryHierarchy")
  opportunities Opportunity[]
  
  @@index([parentId])
  @@index([slug])
}

// Opportunity Types as a table (fully extensible)
model OpportunityType {
  id          Int      @id @default(autoincrement())
  slug        String   @unique
  name        String   // e.g., "Job", "Internship", "Scholarship", "Grant", "Fellowship", etc.
  description String?
  icon        String?
  isActive    Boolean  @default(true)
  opportunities Opportunity[]
  
  @@index([slug])
}
```

### 2.2 Enhanced User Model

```prisma
model User {
  id               Int      @id @default(autoincrement())
  email            String   @unique
  passwordHash     String?
  name             String?
  avatarUrl        String?
  role             Role     @default(seeker)  // Changed from "user" to "seeker"
  loginMethod      String?  // "email" | "google" | "apple" | "linkedin" | "github"
  googleId         String?  @unique
  appleId          String?  @unique
  linkedinId       String?  @unique
  githubId         String?  @unique
  emailVerified    Boolean  @default(false)
  onboardingCompleted Boolean @default(false)
  onboardingStep   Int      @default(0)  // Track onboarding progress (0 = not started)
  providerActivated Boolean @default(false) // Has activated provider mode
  lastSignedIn     DateTime @default(now())
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  // Relations
  profile           UserProfile?
  subscriptions     Subscription[]
  savedOpportunities SavedOpportunity[]
  matchingScores    MatchingScore[]
  aiMessages        AIMessage[]
  userActivities    UserActivity[]
  organizations     OrganizationMember[]
  ownedOrganization Organization?       @relation("OrganizationOwner")
  notifications     Notification[]
  notificationPreferences UserNotificationPreference?
  applications      Application[]
  workspaces        Workspace[]
  workspaceCollections WorkspaceCollection[]
  workspaceDocuments   WorkspaceDocument[]
  interviewPreps    InterviewPrep[]
  coinWallet        CoinWallet?
  coinTransactions  CoinTransaction[]
  hubs              OpportunityHubMember[]
  hubResources      OpportunityHubResource[]
  hubAnnouncements  OpportunityHubAnnouncement[]
  sessions          UserSession[]
  
  @@index([googleId])
  @@index([email])
}
```

### 2.3 Organization Model

```prisma
model Organization {
  id          Int      @id @default(autoincrement())
  name        String
  slug        String   @unique
  description String?
  website     String?
  industry    String?
  logo        String?
  coverImage  String?
  country     String?
  city        String?
  contactEmail String?
  contactPhone String?
  socialLinks Json?    // { linkedin, twitter, facebook }
  size        String?  // "1-10", "11-50", "51-200", "201-1000", "1000+"
  type        String?  // "company", "university", "ngo", "government", "startup", "community"
  verified    Boolean  @default(false)
  verificationDocs String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  ownerId     Int
  owner       User     @relation("OrganizationOwner", fields: [ownerId], references: [id])
  members     OrganizationMember[]
  opportunities Opportunity[]
  campaigns   Campaign[]
  hubResources OpportunityHubResource[]

  @@index([slug])
  @@index([ownerId])
  @@index([country])
  @@index([industry])
}

model OrganizationMember {
  id             Int      @id @default(autoincrement())
  role           String   @default("member") // "admin", "editor", "member", "viewer"
  permissions    Json?    // Granular permissions override
  joinedAt       DateTime @default(now())

  userId         Int
  organizationId Int
  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization   Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)

  @@unique([userId, organizationId])
  @@index([userId])
  @@index([organizationId])
}
```

### 2.4 Enhanced Opportunity Model

```prisma
model Opportunity {
  id           Int    @id @default(autoincrement())
  title        String
  slug         String @unique
  organization String  // Display name (can differ from owning org)
  description  String
  summary      String? // AI-generated short summary
  
  // Extensible type system
  opportunityTypeId Int
  opportunityType   OpportunityType @relation(fields: [opportunityTypeId], references: [id])
  
  categoryId  Int?
  category    OpportunityCategory? @relation(fields: [categoryId], references: [id])
  
  location     String?
  country      String?
  remote       Boolean @default(false)
  deadline     DateTime?
  salaryMin    Float?
  salaryMax    Float?
  currency     String @default("USD")
  fundingAmount Float?  // For scholarships, grants, funding opportunities
  
  // Requirements
  requiredSkills     String[]
  requiredEducation  String[]
  requiredExperience Int?
  requiredLanguages  String[]
  
  // Application
  applicationMethod  ApplicationMethod @default(external_link)
  applicationUrl     String?
  applicationFormId  Int?  // References custom form
  applicationForm    OpportunityForm? @relation("OpportunityApplicationForm")
  
  // Metadata
  tags        String[]
  documents   String[]  // URLs to required documents
  isPremium   Boolean @default(false)
  isActive    Boolean @default(true)
  isFeatured  Boolean @default(false)
  isVerified  Boolean @default(false)  // Admin-verified content
  
  // AI Intelligence
  aiSummary           String?   // AI-generated summary
  matchScoreEnabled   Boolean   @default(true)
  scamAnalysis        Json?     // { is_scam: bool, confidence: float, reasoning: string }
  estimatedPrepEffort String?   // "low", "medium", "high"
  aiGeneratedFields   Json?     // Track which fields were AI-generated
  
  // Provider
  createdBy   Int?
  provider    User?     @relation("ProviderOpportunities", fields: [createdBy], references: [id])
  organizationId Int?
  organization Org? @relation(fields: [organizationId], references: [id])
  
  // Campaign
  campaignId Int?
  campaign   Campaign? @relation(fields: [campaignId], references: [id])
  
  // Tracking
  viewCount     Int @default(0)
  saveCount     Int @default(0)
  clickCount    Int @default(0)
  applyCount    Int @default(0)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  savedBy         SavedOpportunity[]
  matchingScores  MatchingScore[]
  aiMessages      AIMessage[]
  userActivities  UserActivity[]
  applications    Application[]
  hubMembers      OpportunityHubMember[]
  hubAnnouncements OpportunityHubAnnouncement[]
  hubResources    OpportunityHubResource[]
  
  @@index([opportunityTypeId])
  @@index([categoryId])
  @@index([country])
  @@index([deadline])
  @@index([isActive])
  @@index([organizationId])
  @@index([createdBy])
  @@index([slug])
}
```

### 2.5 Campaign & Coin Economy

```prisma
model Campaign {
  id              Int      @id @default(autoincrement())
  name            String
  description     String?
  type            CampaignType
  status          CampaignStatus @default(draft)
  
  // Budget & Spending
  budget          Float    @default(0)
  spent           Float    @default(0)
  currency        String   @default("USD")
  
  // Targeting
  targetCountries   String[]
  targetCategories  String[]
  targetRegions     String[]
  
  // Schedule
  startDate     DateTime?
  endDate       DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  // Owner
  organizationId Int
  organization   Organization @relation(fields: [organizationId], references: [id])
  
  // Relations
  opportunities Opportunity[]
  
  // Analytics (denormalized for performance)
  views         Int @default(0)
  clicks        Int @default(0)
  saves         Int @default(0)
  applications  Int @default(0)
  emailSent     Int @default(0)
  emailOpened   Int @default(0)
  notificationSent    Int @default(0)
  notificationEngaged Int @default(0)
  
  // Campaign Analytics Log
  analytics CampaignAnalytics[]
  
  @@index([organizationId])
  @@index([type])
  @@index([status])
}

model CampaignAnalytics {
  id         Int      @id @default(autoincrement())
  campaignId Int
  campaign   Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  
  date       DateTime @default(now())
  
  views         Int @default(0)
  clicks        Int @default(0)
  saves         Int @default(0)
  applications  Int @default(0)
  emailSent     Int @default(0)
  emailOpened   Int @default(0)
  notificationSent    Int @default(0)
  notificationEngaged Int @default(0)
  
  geographicReach  Json? // { "US": 150, "UK": 30 }
  audienceDemographics Json? // { "age_ranges": {}, "industries": {} }
  
  @@index([campaignId])
  @@index([date])
}

model CoinBundle {
  id          Int    @id @default(autoincrement())
  name        String // "Starter", "Growth", "Professional", "Enterprise"
  coins       Int
  price       Float
  currency    String @default("USD")
  stripePriceId String? // For future Stripe integration
  isActive    Boolean @default(true)
  sortOrder   Int    @default(0)
  createdAt   DateTime @default(now())
  
  @@index([isActive])
}

model CoinWallet {
  id      Int    @id @default(autoincrement())
  userId  Int    @unique
  balance Int    @default(0)
  
  user    User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  transactions CoinTransaction[]
  
  @@index([userId])
}

model CoinTransaction {
  id          Int      @id @default(autoincrement())
  walletId    Int
  wallet      CoinWallet @relation(fields: [walletId], references: [id], onDelete: Cascade)
  userId      Int
  user        User     @relation(fields: [userId], references: [id])
  
  type        CoinTransactionType
  amount      Int      // Positive for credits, negative for debits
  balance     Int      // Running balance after transaction
  description String?
  reference   String?  // Reference to opportunity/campaign ID
  
  // Stripe info (for purchases)
  stripePaymentIntentId String?
  
  createdAt   DateTime @default(now())
  
  @@index([walletId])
  @@index([userId])
  @@index([type])
  @@index([createdAt])
}
```

### 2.6 Application System

```prisma
model OpportunityForm {
  id              Int    @id @default(autoincrement())
  title           String
  description     String?
  
  // Owner
  createdBy       Int
  creator         User   @relation(fields: [createdBy], references: [id])
  organizationId  Int?
  organization    Organization? @relation(fields: [organizationId], references: [id])
  
  // AI Suggestions
  aiSuggestedQuestions Json? // Questions suggested by AI
  
  isTemplate      Boolean @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  fields          FormField[]
  opportunities   Opportunity[] @relation("OpportunityApplicationForm")
  
  @@index([createdBy])
}

model FormField {
  id            Int    @id @default(autoincrement())
  formId        Int
  form          OpportunityForm @relation(fields: [formId], references: [id], onDelete: Cascade)
  
  type          String // "text", "textarea", "email", "phone", "select", "multiselect", "checkbox", "radio", "file", "date", "url", "number"
  label         String
  placeholder   String?
  helpText      String?
  required      Boolean @default(false)
  options       Json?   // For select/multiselect/radio: ["option1", "option2"]
  validation    Json?   // { minLength: 3, maxLength: 500, pattern: "regex", maxFileSize: 5 }
  sortOrder     Int     @default(0)
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([formId])
}

model Application {
  id              Int      @id @default(autoincrement())
  userId          Int
  user            User     @relation(fields: [userId], references: [id])
  opportunityId   Int
  opportunity     Opportunity @relation(fields: [opportunityId], references: [id])
  
  status          ApplicationStatus @default(draft)
  method          ApplicationMethod
  
  // External application tracking
  externalUrl     String?  // For external_link method
  
  // Custom form submission
  formId          Int?
  form            OpportunityForm? @relation(fields: [formId], references: [id])
  formData        Json?    // { "field_id": "value" }
  
  // Resume/CV
  resumeUrl       String?
  coverLetterUrl  String?
  
  // Multi-stage
  currentStage    Int      @default(0)
  totalStages     Int      @default(1)
  stageData       Json?    // [{ "stage": 1, "data": {}, "completed_at": "date" }]
  
  // Invitation
  invitedBy       Int?
  invitationToken String?  @unique
  
  // Tracking
  notes           String?  // User's private notes
  reviewerNotes   String?  // Provider internal notes
  aiScore         Float?   // AI evaluation score
  aiFeedback      String?  // AI-generated feedback
  
  appliedAt       DateTime?
  reviewedAt      DateTime?
  interviewedAt   DateTime?
  decidedAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  // Relations
  interviews InterviewPrep[]
  
  @@unique([userId, opportunityId])
  @@index([userId])
  @@index([opportunityId])
  @@index([status])
}

model InterviewPrep {
  id            Int      @id @default(autoincrement())
  applicationId Int
  application   Application @relation(fields: [applicationId], references: [id], onDelete: Cascade)
  userId        Int
  user          User     @relation(fields: [userId], references: [id])
  
  stage         String   // "phone_screening", "technical", "behavioral", "final_round", "take_home"
  scheduledAt   DateTime?
  duration      Int?     // Minutes
  location      String?  // "zoom", "google_meet", "in_person", "phone"
  meetingLink   String?
  notes         String?
  aiQuestions   Json?    // AI-generated potential questions
  aiFeedback    String?  // AI feedback after interview
  
  completed     Boolean  @default(false)
  completedAt   DateTime?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([applicationId])
  @@index([userId])
}
```

### 2.7 Workspace System

```prisma
model Workspace {
  id          Int    @id @default(autoincrement())
  userId      Int    @unique
  user        User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  collections    WorkspaceCollection[]
  documents      WorkspaceDocument[]
  
  @@index([userId])
}

model WorkspaceCollection {
  id          Int    @id @default(autoincrement())
  workspaceId Int
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  userId      Int
  user        User   @relation(fields: [userId], references: [id])
  
  name        String
  description String?
  icon        String? // emoji or icon name
  color       String? // hex color
  sortOrder   Int    @default(0)
  
  // Can contain saved opportunities, notes, etc.
  items       Json?  // [{ type: "opportunity", id: 123 }, { type: "note", id: 456 }]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([workspaceId])
  @@index([userId])
}

model WorkspaceDocument {
  id          Int    @id @default(autoincrement())
  workspaceId Int
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  userId      Int
  user        User   @relation(fields: [userId], references: [id])
  
  title       String
  content     String  // Markdown or rich text
  type        String  // "note", "cover_letter", "resume", "research", "checklist"
  tags        String[]
  isPinned    Boolean @default(false)
  
  opportunityId Int?  // Linked opportunity
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([workspaceId])
  @@index([userId])
  @@index([type])
}
```

### 2.8 Notification System

```prisma
model Notification {
  id          Int      @id @default(autoincrement())
  userId      Int
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  type        NotificationType @default(in_app)
  category    NotificationCategory
  title       String
  body        String
  link        String?  // Deep link URL
  imageUrl    String?
  
  // Metadata
  metadata    Json?    // { opportunityId: 123, campaignId: 456 }
  
  isRead      Boolean  @default(false)
  readAt      DateTime?
  
  // For email/push delivery
  emailSent     Boolean @default(false)
  emailSentAt   DateTime?
  pushSent      Boolean @default(false)
  pushSentAt    DateTime?
  
  createdAt   DateTime @default(now())
  
  @@index([userId, isRead])
  @@index([userId, createdAt])
  @@index([category])
}

model NotificationTemplate {
  id          Int    @id @default(autoincrement())
  category    NotificationCategory @unique
  title       String // Template with {{variables}}
  body        String // Template with {{variables}}
  
  // For different channels
  emailSubject String?
  emailBody    String?   // HTML template
  pushTitle    String?
  pushBody     String?
  
  isActive    Boolean @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model UserNotificationPreference {
  id                Int    @id @default(autoincrement())
  userId            Int    @unique
  user              User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // Email preferences
  emailDeadlineReminders     Boolean @default(true)
  emailApplicationUpdates    Boolean @default(true)
  emailNewMatches           Boolean @default(true)
  emailCampaignUpdates      Boolean @default(true)
  emailAnnouncements        Boolean @default(true)
  emailMarketing            Boolean @default(false)
  
  // Push preferences
  pushDeadlineReminders     Boolean @default(true)
  pushApplicationUpdates    Boolean @default(true)
  pushNewMatches           Boolean @default(true)
  pushAnnouncements        Boolean @default(true)
  
  // In-app preferences
  inAppDeadlineReminders     Boolean @default(true)
  inAppApplicationUpdates    Boolean @default(true)
  inAppNewMatches           Boolean @default(true)
  inAppAnnouncements        Boolean @default(true)
  
  // Quiet hours
  quietHoursEnabled Boolean @default(false)
  quietHoursStart   String?  // "22:00"
  quietHoursEnd     String?  // "08:00"
  timezone          String?  // "America/New_York"
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

### 2.9 Opportunity Hub System

```prisma
model OpportunityHubMember {
  id            Int      @id @default(autoincrement())
  opportunityId Int
  opportunity   Opportunity @relation(fields: [opportunityId], references: [id], onDelete: Cascade)
  userId        Int
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  role          HubMemberRole @default(follower)
  joinedAt      DateTime @default(now())
  
  @@unique([userId, opportunityId])
  @@index([opportunityId])
  @@index([userId])
}

model OpportunityHubAnnouncement {
  id            Int      @id @default(autoincrement())
  opportunityId Int
  opportunity   Opportunity @relation(fields: [opportunityId], references: [id], onDelete: Cascade)
  userId        Int
  user          User     @relation(fields: [userId], references: [id])
  
  title         String
  content       String   // Rich text or markdown
  isPinned      Boolean  @default(false)
  isImportant   Boolean  @default(false)
  
  readBy        Json?    // [userId, userId] — track which members have read
  notifyFollowers Boolean @default(true) // Send notification to all followers
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([opportunityId])
  @@index([isPinned])
}

model OpportunityHubResource {
  id            Int      @id @default(autoincrement())
  opportunityId Int
  opportunity   Opportunity @relation(fields: [opportunityId], references: [id], onDelete: Cascade)
  userId        Int
  user          User     @relation(fields: [userId], references: [id])
  
  title         String
  description   String?
  type          String   // "document", "link", "video", "image", "file"
  url           String
  fileSize      Int?
  mimeType      String?
  
  uploaderId    Int?
  uploader      User?    @relation("ResourceUploader", fields: [uploaderId], references: [id])
  
  createdAt     DateTime @default(now())
  
  @@index([opportunityId])
}
```

### 2.10 Session Management

```prisma
model UserSession {
  id          Int      @id @default(autoincrement())
  userId      Int
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  token       String   @unique
  deviceInfo  String?  // User-agent
  ipAddress   String?
  isActive    Boolean  @default(true)
  lastUsedAt  DateTime @default(now())
  expiresAt   DateTime
  
  createdAt   DateTime @default(now())
  
  @@index([userId])
  @@index([token])
  @@index([isActive])
}
```

### 2.11 Audit & Activity Logging

```prisma
model AuditLog {
  id          Int      @id @default(autoincrement())
  userId      Int?
  action      String   // "create_opportunity", "publish_campaign", "purchase_coins", etc.
  entityType  String?  // "opportunity", "campaign", "coin_transaction", "user"
  entityId    Int?
  oldValue    Json?
  newValue    Json?
  ipAddress   String?
  metadata    Json?
  
  createdAt   DateTime @default(now())
  
  @@index([userId])
  @@index([action])
  @@index([entityType, entityId])
  @@index([createdAt])
}
```

---

## 3. Authentication & Identity System

### 3.1 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       Client Browser                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────────┐  │
│  │ Login    │  │ Signup   │  │Google OAuth│  │Forgot Password │  │
│  │ Page     │  │Page      │  │ Button    │  │ Page           │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───────┬────────┘  │
│       │              │             │                 │           │
│  ┌────▼──────────────▼─────────────▼─────────────────▼────────┐ │
│  │                    useAuth() Hook                            │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │ │
│  │  │login()   │ │register()│ │logout()  │ │startGoogle() │   │ │
│  │  └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────┬───────┘   │ │
│  └───────┼────────────┼────────────┼───────────────┼───────────┘ │
└──────────┼────────────┼────────────┼───────────────┼─────────────┘
           │            │            │               │
     ┌─────▼────────────▼────────────▼───────────────▼──────────┐
     │              tRPC / Express API                            │
     │  ┌──────────────────────────────────────────────────────┐ │
     │  │              createContext() Middleware               │ │
     │  │  1. Parse cookie from request                         │ │
     │  │  2. Fallback to Authorization Bearer header           │ │
     │  │  3. Verify JWT via verifySessionToken()               │ │
     │  │  4. Fetch user from DB                                │ │
     │  │  5. Attach user to context                            │ │
     │  └──────────────────────────────────────────────────────┘ │
     │  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
     │  │ auth    │  │ password │  │ google   │  │ session   │  │
     │  │ router  │  │ reset    │  │ auth     │  │ management│  │
     │  └─────────┘  └──────────┘  └──────────┘  └───────────┘  │
     └───────────────────────────────────────────────────────────┘
```

### 3.2 Authentication Flows

#### 3.2.1 Email/Password Registration
```
1. Client → POST register(email, password, name)
2. Server validates input (email format, password ≥ 8 chars)
3. Server checks for existing user (CONFLICT if exists)
4. Server hashes password (bcrypt, 10 rounds)
5. Server creates User record with role="seeker", loginMethod="email"
6. Server creates Subscription (free plan)
7. Server creates CoinWallet (0 balance)
8. Server creates initial free subscription
9. Server generates JWT session token (365d expiration)
10. Server sets HTTP-only cookie with session token
11. Server returns serialized user (no passwordHash)
12. Client stores user in React Query cache
13. Client redirects to /onboarding
```

#### 3.2.2 Google OAuth Flow
```
1. Client: window.location.href = /api/auth/google?state=/onboarding
2. Server redirects to Google OAuth consent screen
3. User approves → Google redirects to /api/auth/google/callback
4. Server exchanges auth code for tokens
5. Server fetches user profile (email, name, avatar) from Google
6. Server checks if googleId exists in DB
   - EXISTS → Login: update lastSignedIn, generate JWT
   - NOT EXISTS → Check email:
     - Email exists → Link Google account to existing user
     - Email doesn't exist → Create new user
7. Server generates JWT + sets cookie
8. Server redirects to original state path (/onboarding or /dashboard)
```

#### 3.2.3 Password Reset Flow
```
1. Client → POST forgot-password(email)
2. Server generates reset token (jose, 1h expiration)
3. Server stores hashed token in DB (or sends to email)
4. Server sends email with reset link
5. Client clicks link → /reset-password?token=xxx
6. Client → POST reset-password(token, newPassword)
7. Server verifies token, updates password hash
8. Server invalidates all existing sessions
9. Server redirects to /login
```

#### 3.2.4 Session Management
```
1. All sessions stored in UserSession table
2. Each login creates a new session entry
3. Users can view active sessions in Profile/Settings
4. Users can revoke individual sessions
5. Password reset revokes ALL sessions
6. Sessions expire after 365 days (configurable)
7. Session token rotation on role change
```

### 3.3 Protected Routes & Procedures

```typescript
// tRPC Middleware
const isAuthenticated = t.middleware(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

const isAdmin = t.middleware(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
  return next({ ctx: { ...ctx, user: ctx.user } });
});

const isProvider = t.middleware(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (!ctx.user.providerActivated && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Provider mode not activated" });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

// Usage
const publicProcedure = t.procedure;
const protectedProcedure = t.procedure.use(isAuthenticated);
const adminProcedure = t.procedure.use(isAdmin);
const providerProcedure = t.procedure.use(isProvider);
```

---

## 4. Role Management & RBAC

### 4.1 Role Hierarchy

```
                    ┌───────────┐
                    │   admin   │  Platform-wide super-admin
                    └─────┬─────┘
                          │
              ┌───────────┴───────────┐
              │                       │
         ┌────┴────┐           ┌─────┴─────┐
         │moderator│           │  seeker    │  Core identity
         └────┬────┘           └─────┬─────┘
              │                      │
              │              ┌───────┴───────┐
              │              │providerActivated│
              │              │ (boolean flag)  │
              │              └───────┬───────┘
              │                      │
              │              ┌───────┴───────┐
              │              │  org_admin    │
              │              │  org_member   │
              │              │  individual   │
              │              └───────────────┘
              │
         ┌────┴────┐
         │  admin  │
         └─────────┘
```

### 4.2 Permissions Matrix

| Action | seeker | provider | org_admin | moderator | admin |
|--------|--------|----------|-----------|-----------|-------|
| View opportunities | ✓ | ✓ | ✓ | ✓ | ✓ |
| Save opportunities | ✓ | ✓ | ✓ | ✓ | ✓ |
| Apply to opportunities | ✓ | ✓ | ✓ | ✓ | ✓ |
| Use AI assistant | ✓* | ✓* | ✓* | ✓ | ✓ |
| Create opportunities | ✗ | ✓ | ✓ | ✗ | ✓ |
| Create campaigns | ✗ | ✓ | ✓ | ✗ | ✓ |
| View own analytics | ✓ | ✓ | ✓ | ✓ | ✓ |
| View provider analytics | ✗ | ✓ | ✓ | ✗ | ✓ |
| View platform analytics | ✗ | ✗ | ✗ | ✗ | ✓ |
| Moderate content | ✗ | ✗ | ✗ | ✓ | ✓ |
| Manage users | ✗ | ✗ | ✓(own org) | ✗ | ✓ |
| Manage coins | ✗ | ✓ | ✓ | ✗ | ✓ |
| Access admin panel | ✗ | ✗ | ✗ | ✓ | ✓ |
| Access workspace | ✓* | ✓* | ✓* | ✓ | ✓ |

*Premium subscription required for advanced features

### 4.3 Role Switching UX

```
┌──────────────────────────────────────────────────┐
│  Dashboard Header (when providerActivated=true)   │
│                                                    │
│  ┌──────────────┐  ┌──────────────┐              │
│  │  Seeker Mode  │  │ Provider Mode│              │
│  │  (current)    │  │              │              │
│  └──────────────┘  └──────────────┘              │
│                                                    │
│  ┌──────────────────────────────────────────────┐ │
│  │  Provider Dashboard Content                   │ │
│  │  - Campaigns                                  │ │
│  │  - Drafts                                     │ │
│  │  - Published                                  │ │
│  │  - Analytics                                  │ │
│  │  - Coin Wallet                                │ │
│  │  - AI Copilot                                 │ │
│  └──────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────┘
```

---

## 5. Conversational Onboarding

### 5.1 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                 Onboarding Component                      │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Stage 1: Welcome & Identity                       │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  AI Avatar: "Hi! I'm your AI guide. Let's   │  │  │
│  │  │  set up your profile. What's your name?"    │  │  │
│  │  │  [User types name]                          │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  │  ▶ Typewriter animation for AI messages            │  │
│  │  ▶ Smooth fade transitions between questions       │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Stage 2: Opportunity Preferences                  │  │
│  │  ▶ What types of opportunities interest you?        │  │
│  │  ▶ What industries excite you?                      │  │
│  │  ▶ Based on answer → dynamically generate follow-up │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Stage 3: Skills & Background                      │  │
│  │  ▶ Education level → field → institution           │  │
│  │  ▶ Skills (tag-based with autocomplete)             │  │
│  │  ▶ Languages                                        │  │
│  │  ▶ Experience level → years                         │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Stage 4: Location & Goals                         │  │
│  │  ▶ Country → city → remote preference               │  │
│  │  ▶ Career goals (textarea with AI suggestions)      │  │
│  │  ▶ Notification preferences                         │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Stage 5: AI Personalization                       │  │
│  │  ▶ AI generates initial recommendations            │  │
│  │  ▶ "Based on your profile, here are your top 3     │  │
│  │    matched opportunities..."                        │  │
│  │  ▶ "I've also prepared a career roadmap for you"   │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 5.2 Question Flow (Dynamic AI-Driven)

```typescript
// Question tree data structure
type QuestionNode = {
  id: string;
  question: string;
  type: "text" | "select" | "multiselect" | "chip" | "textarea" | "country" | "slider";
  options?: { label: string; value: string; emoji?: string }[];
  followUp?: (answer: string) => QuestionNode[]; // Dynamic branching
  skipIf?: (previousAnswers: Record<string, any>) => boolean;
  validate?: (answer: any) => string | null; // Error message or null
  aiPersonalized?: boolean; // Use AI to generate question
};
```

### 5.3 Provider Activation (Post-Onboarding)

```
Button: "Post an Opportunity" (visible in seeker dashboard)
  ↓
Provider Activation Modal:
  ┌──────────────────────────────────────┐
  │  Activate Provider Mode              │
  │                                      │
  │  Are you posting as:                 │
  │  ○ Individual                        │
  │  ○ Organization                      │
  │                                      │
  │  (if Organization)                   │
  │  Organization Name: [_________]      │
  │  Website: [_________]               │
  │  Description: [_________]           │
  │  Industry: [▼ Select ▼]             │
  │  Country: [▼ Select ▼]              │
  │  Logo: [Upload Image]               │
  │                                      │
  │  [Activate Provider Mode]            │
  └──────────────────────────────────────┘
```

---

## 6. Provider System & Organizations

### 6.1 Organization Management

```typescript
// tRPC Router: organization
{
  create: {
    input: {
      name, slug, description?, website?, industry?, country?,
      logo?, contactEmail?, contactPhone?, type?
    },
    mutation: creates org + OrganizationMember (role: "admin")
  },
  get: { input: { id? | slug? }, query: returns org with members },
  update: { input: { id, ...fields }, mutation: updates org (org_admin only) },
  list: { input: { userId? }, query: returns user's orgs },
  members: {
    list: { input: { organizationId }, query: returns members },
    invite: { input: { organizationId, email, role }, mutation: sends invite },
    remove: { input: { organizationId, userId }, mutation: removes member },
    updateRole: { input: { organizationId, userId, role }, mutation: updates role }
  },
  verify: { input: { organizationId }, mutation: marks verified (admin only) }
}
```

### 6.2 Provider Dashboard

```
┌──────────────────────────────────────────────────────────┐
│  Provider Workspace                                       │
│  ┌──────┬──────┬──────┬──────┬──────┬──────┬──────┬──────┐│
│  │Dash  │Opportun│Drafts│Campns│Analyt│Wallet│Copro │Billin││
│  │board │unities│      │      │ics   │      │ilot  │g     ││
│  └──────┴──────┴──────┴──────┴──────┴──────┴──────┴──────┘│
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐│
│  │  Quick Stats                                            ││
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌───────────────┐ ││
│  │  │Active   │ │Total    │ │Total    │ │Coin Balance   │ ││
│  │  │Opps: 12 │ │Views: 1.2K│ │Appls: 45│ │  1,250 🪙   │ ││
│  │  └─────────┘ └─────────┘ └─────────┘ └───────────────┘ ││
│  │                                                          ││
│  │  Recent Opportunities                                    ││
│  │  ┌──────────────────────────────────────────────────┐   ││
│  │  │ Senior Software Engineer  Views: 230  Appls: 8  │   ││
│  │  │ ──────────────────────────────────────────────── │   ││
│  │  │ Marketing Intern              Views: 150  Appls: 12│ ││
│  │  └──────────────────────────────────────────────────┘   ││
│  │                                                          ││
│  │  [Create New Opportunity] [+ Launch Campaign]            ││
│  └─────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘
```

---

## 7. Campaign & Coin Economy

### 7.1 Campaign Types & Pricing

| Campaign Type | Description | Coin Cost | Duration |
|--------------|------------|-----------|----------|
| Standard Listing | Basic listing in search results | 50 | 30 days |
| Featured Listing | Highlighted in search + category | 200 | 14 days |
| Homepage Promotion | Show on homepage banner | 500 | 7 days |
| AI Recommendation Boost | Prioritized in AI matches | 300 | 14 days |
| Email Campaign | Broadcast to matched seekers | 150 + 5/email | One-time |
| Push Notification | Push to matched app users | 100 | One-time |
| Newsletter Inclusion | Featured in weekly digest | 250 | One issue |
| Regional Promotion | Targeted to specific region | 350 | 7 days |
| Country-Specific | Targeted to one country | 250 | 7 days |
| Category Promotion | Featured in category page | 200 | 14 days |
| Sponsored Placement | Top of search results | 800 | 7 days |

### 7.2 Coin Bundles

| Bundle | Coins | Price (USD) | Price per Coin |
|--------|-------|-------------|----------------|
| Starter | 100 | $9 | $0.09 |
| Growth | 500 | $39 | $0.078 |
| Professional | 2,000 | $129 | $0.0645 |
| Enterprise | 10,000 | $499 | $0.0499 |

### 7.3 Coin Transaction Flow

```
1. User purchases coin bundle via Stripe
2. Stripe creates PaymentIntent → success
3. Server creates CoinTransaction (type: "purchase", amount: +coins)
4. Server updates CoinWallet.balance
5. User creates campaign → spends coins
6. Server creates CoinTransaction (type: "campaign_spend", amount: -coins)
7. Server updates CoinWallet.balance
8. If balance insufficient → show upsell modal
```

### 7.4 Campaign Lifecycle

```
Draft ──→ Active ──→ Paused ──→ Active ──→ Completed
  │                   │                       │
  └──→ Cancelled      └──→ Cancelled          │
                                              │
Auto-complete when:                           │
- End date reached ───────────────────────────┘
- Budget exhausted ───────────────────────────┘
```

---

## 8. Application System & Form Builder

### 8.1 Application Methods

| Method | UX | Data Storage |
|--------|----|-------------|
| External Link | Button redirects to external URL | `externalUrl` field |
| Platform Form | Inline form submission | `formData` JSON on Application |
| Resume Only | File upload field | `resumeUrl` field |
| Custom Form | Drag-and-drop form builder | Dynamic fields via `FormField` model |
| Multi-Stage | Multi-step wizard | `stageData` JSON, `currentStage` tracking |
| Invitation Only | Private link / token | `invitationToken`, `invitedBy` |

### 8.2 Form Builder

```
┌──────────────────────────────────────────────────────────┐
│  Form Builder  [Save Draft] [Preview] [Share]            │
│                                                           │
│  ┌────────────┐  ┌────────────────────────────────────┐  │
│  │  Fields     │  │  Form Preview                      │  │
│  │             │  │                                    │  │
│  │  Text       │  │  Full Name *                       │  │
│  │  Textarea   │  │  [________________]               │  │
│  │  Email      │  │                                    │  │
│  │  Phone      │  │  Email *                           │  │
│  │  Select     │  │  [________________]               │  │
│  │  MultiSelect│  │                                    │  │
│  │  Checkbox   │  │  Why are you interested? *         │  │
│  │  Radio      │  │  [________________]               │  │
│  │  File Upload│  │                                    │  │
│  │  Date       │  │  Years of Experience               │  │
│  │  URL        │  │  [▼ 0 ▼]                          │  │
│  │  Number     │  │                                    │  │
│  │             │  │  [Submit Application]              │  │
│  └────────────┘  └────────────────────────────────────┘  │
│                                                           │
│  AI Suggest Questions:                                    │
│  ┌────────────────────────────────────────────────────┐  │
│  │ ✨ Based on this job posting, here are recommended  │  │
│  │    questions:                                      │  │
│  │  • What's your experience with React?              │  │
│  │  • Do you have a portfolio?                        │  │
│  │  • Are you available for on-site work?              │  │
│  │  [Add All] [Customize]                             │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

### 8.3 Application Status Flow

```
                     ┌──────────┐
                     │  Draft   │
                     └────┬─────┘
                          │ User submits
                     ┌────▼─────┐
                     │ Submitted│◄── Provider can request changes
                     └────┬─────┘
                          │ Provider reviews
                    ┌─────┴──────┐
                    │            │
               ┌────▼───┐  ┌────▼────┐
               │Under   │  │Rejected │
               │Review   │  └─────────┘
               └────┬───┘
                    │
               ┌────▼────┐
               │Shortlist│
               └────┬────┘
                    │
              ┌─────▼─────┐
              │ Interviewed│
              └─────┬─────┘
                    │
              ┌─────┴──────┐
              │            │
         ┌────▼───┐  ┌────▼────┐
         │Accepted│  │Rejected │
         └────────┘  └─────────┘

Additional: withdrawn (user cancels), waitlisted (backup)
```

---

## 9. AI Copilot System

### 9.1 Seeker Copilot

```typescript
// AI-Powered Features for Seekers

interface SeekerCopilot {
  // Discovery
  personalizedRecommendations: (userId: number) => Promise<Opportunity[]>;
  opportunityMatchScore: (userId: number, oppId: number) => Promise<MatchResult>;
  eligibilityAnalysis: (userId: number, oppId: number) => Promise<EligibilityReport>;
  
  // Preparation
  resumeOptimization: (userId: number, oppId: number) => Promise<OptimizationSuggestions>;
  coverLetterGeneration: (userId: number, oppId: number, style?: string) => Promise<string>;
  applicationChecklist: (oppId: number) => Promise<ChecklistItem[]>;
  interviewPreparation: (oppId: number, jobDescription: string) => Promise<InterviewQuestions>;
  
  // Management
  deadlineReminders: (userId: number) => Promise<Reminder[]>;
  careerRoadmap: (userId: number) => Promise<CareerPath[]>;
  applicationAnalytics: (userId: number) => Promise<ApplicationInsights>;
  
  // AI Mentoring
  askMentor: (userId: number, question: string) => Promise<string>;
  skillGapAnalysis: (userId: number, targetRole: string) => Promise<SkillGap[]>;
  industryInsights: (industry: string) => Promise<MarketInsight>;
}
```

### 9.2 Provider Copilot

```typescript
interface ProviderCopilot {
  // Content Optimization
  rewriteTitle: (title: string, opportunityType: string) => Promise<string>;
  rewriteDescription: (description: string, bestPractices?: boolean) => Promise<string>;
  suggestEligibilityCriteria: (title: string, description: string) => Promise<string[]>;
  suggestTags: (title: string, description: string) => Promise<string[]>;
  
  // Form & Application
  suggestApplicationQuestions: (opportunity: Opportunity) => Promise<FormField[]>;
  improveApplicationForm: (form: OpportunityForm) => Promise<ImprovementSuggestion[]>;
  
  // Campaign Intelligence
  predictEngagement: (draft: CampaignDraft) => Promise<EngagementPrediction>;
  estimateAudienceReach: (campaign: Campaign) => Promise<AudienceEstimate>;
  suggestCampaignImprovements: (campaign: Campaign) => Promise<Suggestion[]>;
  recommendPricingTier: (opportunity: Opportunity) => Promise<PricingRecommendation>;
  optimizePublicationTiming: (opportunity: Opportunity) => Promise<TimeRecommendation>;
  summarizeApplicantQuality: (applicants: Application[]) => Promise<ApplicantSummary>;
}
```

### 9.3 Admin Copilot

```typescript
interface AdminCopilot {
  // Content Moderation
  detectScam: (opportunity: Opportunity) => Promise<ScamAnalysis>;
  detectDuplicate: (opportunity: Opportunity) => Promise<DuplicateCheck>;
  detectSpam: (content: string) => Promise<SpamAnalysis>;
  flagSuspiciousOrganization: (org: Organization) => Promise<SuspicionReport>;
  verifyContentQuality: (opportunity: Opportunity) => Promise<QualityReport>;
  
  // Moderation Actions
  recommendModerationAction: (flags: Flag[]) => Promise<ActionRecommendation>;
  autoModerate: (content: string, rules: ModerationRule[]) => Promise<ModerationResult>;
  
  // Platform Intelligence
  generateReports: (filters: ReportFilters) => Promise<PlatformReport>;
  platformInsights: () => Promise<InsightDashboard>;
  detectTrends: (category?: string) => Promise<TrendReport>;
  userSegmentation: (criteria: SegmentCriteria) => Promise<UserSegment[]>;
}
```

### 9.4 LLM Integration Architecture

```typescript
// server/_core/copilot.ts
import { invokeLLM } from "./llm";

// System prompts for each copilot persona
const SEEKER_SYSTEM_PROMPT = `You are an expert career coach and opportunity matching assistant.
Your role is to help users discover, prepare for, and win opportunities.
Be encouraging, specific, and actionable.`;

const PROVIDER_SYSTEM_PROMPT = `You are an expert recruitment and marketing strategist.
Your role is to help organizations create compelling opportunities and reach the right audience.
Use data-driven suggestions and best practices.`;

const ADMIN_SYSTEM_PROMPT = `You are a platform safety and quality expert.
Your role is to detect problematic content, ensure quality, and provide actionable moderation recommendations.
Be thorough and evidence-based.`;

// Copilot invocation pattern
async function askCopilot(
  prompt: string,
  context: CopilotContext,
  options?: { maxTokens?: number; responseFormat?: ResponseFormat }
): Promise<string> {
  const systemPrompt = getSystemPromptForRole(context.role);
  
  const result = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: buildContextualPrompt(prompt, context) }
    ],
    ...options
  });
  
  return result.choices[0].message.content;
}
```

---

## 10. Workspace System

### 10.1 Workspace Layout (Premium Seekers)

```
┌────────────────────────────────────────────────────────────┐
│  My Workspace                                [Search...]   │
│  ┌────────────────────────────────────────────────────────┐│
│  │  Quick Stats                                           ││
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌────────────┐ ││
│  │  │Saved │ │In    │ │In    │ │Upcoming│ │Documents   │ ││
│  │  │  23  │ │Progress│ │Review│ │Deadlines│ │    8      │ ││
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └────────────┘ ││
│  │                                                         ││
│  │  Collections                                            ││
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐        ││
│  │  │ 📁 Tech    │ │ 📁 Summer  │ │ 📁 Scholar- │        ││
│  │  │ Internships│ │ 2026 Jobs  │ │ ships      │        ││
│  │  │ 5 items    │ │ 3 items    │ │ 2 items    │        ││
│  │  └────────────┘ └────────────┘ └────────────┘        ││
│  │                                                         ││
│  │  Recent Activity                                        ││
│  │  ┌────────────────────────────────────────────────────┐││
│  │  │ ✓ Applied to Senior Dev at Google (2h ago)         │││
│  │  │ 📄 Created cover letter for Design Intern (1d ago) │││
│  │  │ 🔔 Deadline reminder: McKinsey (3 days left)       │││
│  │  │ 📁 Added to "Tech Internships" collection          │││
│  │  └────────────────────────────────────────────────────┘││
│  │                                                         ││
│  │  Timeline / Calendar (Upcoming Deadlines)              ││
│  │  ┌────────────────────────────────────────────────────┐││
│  │  │ Mon 15  ──► McKinsey Application Due               │││
│  │  │ Wed 17  ──► Google Phone Screening                  │││
│  │  │ Fri 19  ──► Interview Prep Session                  │││
│  │  └────────────────────────────────────────────────────┘││
│  └────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────┘
```

### 10.2 Workspace Features

- **Collections**: Create named folders to organize saved opportunities
- **Documents**: Store notes, cover letters, resumes (markdown/rich text)
- **Application Tracking**: Visual pipeline (Saved → Applied → In Review → Interview → Offer)
- **Deadline Calendar**: Upcoming deadlines with countdown
- **Interview Prep**: AI-generated questions, scheduled mock interviews
- **Activity Log**: Chronological feed of all workspace actions
- **Notes**: Linked to specific opportunities or general

---

## 11. Notification System

### 11.1 Notification Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Event       │────►│  Notification│────►│  Delivery     │
│  Triggers    │     │  Service     │     │  Channels     │
│              │     │              │     │              │
│ • Deadline   │     │ 1. Create    │     │ • In-App     │
│ • Match      │     │    notifica- │     │   (real-time)│
│ • Status     │     │    tion      │     │ • Email      │
│ • Campaign   │     │    record    │     │   (SendGrid) │
│ • Announce-  │     │ 2. Template  │     │ • Push       │
│   ment       │     │    rendering │     │   (Firebase) │
│ • Invitation │     │ 3. User      │     │              │
│              │     │    preference│     │              │
│              │     │    check     │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
```

### 11.2 Notification Center UI

```
┌──────────────────────────────────────────────────┐
│  🔔 Notifications                    [Mark All Read]│
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │ ● Application Update: Google call scheduled   │ │
│  │   for Friday at 2PM                            │ │
│  │   2 hours ago                                  │ │
│  ├────────────────────────────────────────────────┤ │
│  │ ● Deadline Reminder: McKinsey application     │ │
│  │   due in 3 days                                │ │
│  │   Yesterday                                    │ │
│  ├────────────────────────────────────────────────┤ │
│  │ ○ New Match: 3 opportunities matched your     │ │
│  │   profile                                      │ │
│  │   2 days ago                                   │ │
│  ├────────────────────────────────────────────────┤ │
│  │ ○ Campaign: Your ad reached 230 people         │ │
│  │   3 days ago                                   │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  Filters: [All] [Unread] [Deadlines] [Updates]     │
└──────────────────────────────────────────────────────┘
```

---

## 12. Opportunity Hubs

### 12.1 Hub Layout

```
┌──────────────────────────────────────────────────────────┐
│  Opportunity Hub: Google Software Engineering Intern 2026 │
│  ┌──────────────┐  ┌───────────────────────────────────┐ │
│  │  Hub Sidebar  │  │  Main Content                     │ │
│  │              │  │                                   │ │
│  │  ● Overview  │  │  📌 Pinned Announcements           │ │
│  │  ● Announce- │  │  ┌──────────────────────────────┐ │ │
│  │    ments     │  │  │ 🗓 Application deadline       │ │ │
│  │  ● Resources │  │  │    extended to July 30!      │ │ │
│  │  ● Updates   │  │  └──────────────────────────────┘ │ │
│  │  ● Questions │  │                                   │ │
│  │  ● Members   │  │  Latest Announcements              │ │
│  │              │  │  ┌──────────────────────────────┐ │ │
│  │  [Join Hub]  │  │  │ Week 1: Welcome to the       │ │ │
│  │              │  │  │ program! Here's what to      │ │ │
│  │              │  │  │ expect...                     │ │ │
│  └──────────────┘  │  └──────────────────────────────┘ │ │
│                    │                                   │ │
│                    │  Resources                         │ │
│                    │  ┌──────────────────────────────┐ │ │
│                    │  │ 📄 Prep Guide.pdf             │ │ │
│                    │  │ 🔗 Sample Projects Link       │ │ │
│                    │  └──────────────────────────────┘ │ │
│                    └───────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

### 12.2 Hub Features

- **Join/Follow**: One-click join with role (follower/applicant/member/organizer)
- **Announcements**: Organizers publish updates, can pin important ones
- **Resources**: Documents, links, videos shared by organizers
- **Updates**: Deadline changes, status updates, new information
- **Members**: See who else is in the hub (privacy-respecting)
- **Notifications**: Followers receive notifications for new announcements
- **This is NOT a chat**: It's an announcement + resource space

---

## 13. tRPC Router Architecture

### 13.1 Complete Router Tree

```typescript
export const appRouter = router({
  // System
  system: systemRouter,
  
  // Auth & Identity
  auth: router({
    me: publicProcedure.query,
    register: publicProcedure.mutation,
    login: publicProcedure.mutation,
    logout: publicProcedure.mutation,
    forgotPassword: publicProcedure.mutation,
    resetPassword: publicProcedure.mutation,
    verifyEmail: publicProcedure.mutation,
    changePassword: protectedProcedure.mutation,
    sessions: router({
      list: protectedProcedure.query,
      revoke: protectedProcedure.mutation,
      revokeAll: protectedProcedure.mutation,
    }),
  }),
  
  // Google Auth (handled via Express routes, not tRPC)
  // Routes at /api/auth/google and /api/auth/google/callback
  
  // Profile & Onboarding
  profile: router({
    get: protectedProcedure.query,
    update: protectedProcedure.mutation,
    updateOnboarding: protectedProcedure.mutation,
    getOnboardingProgress: protectedProcedure.query,
  }),
  
  // Provider Activation
  provider: router({
    activate: protectedProcedure.mutation,
    deactivate: protectedProcedure.mutation,
    status: protectedProcedure.query,
  }),
  
  // Organizations
  organization: router({
    create: protectedProcedure.mutation,
    get: publicProcedure.query,
    update: protectedProcedure.mutation,
    list: protectedProcedure.query,
    members: router({
      list: protectedProcedure.query,
      invite: protectedProcedure.mutation,
      remove: protectedProcedure.mutation,
      updateRole: protectedProcedure.mutation,
    }),
    verify: adminProcedure.mutation,
  }),
  
  // Opportunities (enhanced)
  opportunities: router({
    list: publicProcedure.query,
    get: publicProcedure.query,
    getBySlug: publicProcedure.query,
    create: providerProcedure.mutation,
    update: providerProcedure.mutation,
    delete: providerProcedure.mutation,
    getTypes: publicProcedure.query,
    getCategories: publicProcedure.query,
    // AI Intelligence
    getMatchScore: protectedProcedure.query,
    getEligibilityAnalysis: protectedProcedure.query,
    getAISummary: publicProcedure.query,
  }),
  
  // Saved Opportunities
  saved: router({
    list: protectedProcedure.query,
    save: protectedProcedure.mutation,
    unsave: protectedProcedure.mutation,
    updateStatus: protectedProcedure.mutation,
    addNote: protectedProcedure.mutation,
  }),
  
  // Applications
  applications: router({
    // Seeker endpoints
    list: protectedProcedure.query,
    get: protectedProcedure.query,
    create: protectedProcedure.mutation,
    withdraw: protectedProcedure.mutation,
    // Provider endpoints
    listByOpportunity: providerProcedure.query,
    review: providerProcedure.mutation,
    updateStatus: providerProcedure.mutation,
    addReviewerNotes: providerProcedure.mutation,
    // Form builder
    forms: router({
      create: providerProcedure.mutation,
      get: publicProcedure.query,
      update: providerProcedure.mutation,
      aiSuggestQuestions: providerProcedure.query,
    }),
    // Multi-stage
    submitStage: protectedProcedure.mutation,
    // Invitation
    invite: providerProcedure.mutation,
    acceptInvitation: publicProcedure.mutation,
  }),
  
  // Campaigns
  campaigns: router({
    create: providerProcedure.mutation,
    get: providerProcedure.query,
    update: providerProcedure.mutation,
    list: providerProcedure.query,
    launch: providerProcedure.mutation,
    pause: providerProcedure.mutation,
    complete: providerProcedure.mutation,
    getAnalytics: providerProcedure.query,
    getCostEstimate: providerProcedure.query,
  }),
  
  // Coin Economy
  coins: router({
    getWallet: protectedProcedure.query,
    getTransactions: protectedProcedure.query,
    getBundles: publicProcedure.query,
    purchase: protectedProcedure.mutation, // Creates Stripe PaymentIntent
    // Stripe webhook handles the confirmation
  }),
  
  // Subscriptions
  subscription: router({
    get: protectedProcedure.query,
    upgrade: protectedProcedure.mutation,
    cancel: protectedProcedure.mutation,
    getPlans: publicProcedure.query,
  }),
  
  // AI Copilot
  copilot: router({
    seeker: router({
      chat: protectedProcedure.mutation,
      generateCoverLetter: protectedProcedure.mutation,
      tailorResume: protectedProcedure.mutation,
      analyzeEligibility: protectedProcedure.query,
      prepareInterview: protectedProcedure.query,
      getCareerRoadmap: protectedProcedure.query,
      askMentor: protectedProcedure.mutation,
    }),
    provider: router({
      chat: providerProcedure.mutation,
      rewriteTitle: providerProcedure.mutation,
      rewriteDescription: providerProcedure.mutation,
      suggestCriteria: providerProcedure.query,
      suggestQuestions: providerProcedure.query,
      predictEngagement: providerProcedure.query,
      estimateAudience: providerProcedure.query,
      suggestImprovements: providerProcedure.query,
    }),
    admin: router({
      chat: adminProcedure.mutation,
      detectScam: adminProcedure.query,
      detectDuplicate: adminProcedure.query,
      detectSpam: adminProcedure.query,
      generateReport: adminProcedure.query,
      getPlatformInsights: adminProcedure.query,
    }),
  }),
  
  // AI Chat (legacy, will be superseded by copilot)
  aiChat: router({
    getHistory: protectedProcedure.query,
    sendMessage: protectedProcedure.mutation,
  }),
  
  // Matching Engine
  matching: router({
    getScores: protectedProcedure.query,
    calculateScores: protectedProcedure.mutation,
    getPersonalizedRecommendations: protectedProcedure.query,
  }),
  
  // Workspace
  workspace: router({
    get: protectedProcedure.query,
    collections: router({
      create: protectedProcedure.mutation,
      update: protectedProcedure.mutation,
      delete: protectedProcedure.mutation,
      addItem: protectedProcedure.mutation,
      removeItem: protectedProcedure.mutation,
    }),
    documents: router({
      create: protectedProcedure.mutation,
      update: protectedProcedure.mutation,
      delete: protectedProcedure.mutation,
      get: protectedProcedure.query,
    }),
  }),
  
  // Notifications
  notifications: router({
    list: protectedProcedure.query,
    markRead: protectedProcedure.mutation,
    markAllRead: protectedProcedure.mutation,
    getPreferences: protectedProcedure.query,
    updatePreferences: protectedProcedure.mutation,
    getUnreadCount: protectedProcedure.query,
  }),
  
  // Opportunity Hubs
  hubs: router({
    get: publicProcedure.query,
    join: protectedProcedure.mutation,
    leave: protectedProcedure.mutation,
    announcements: router({
      list: publicProcedure.query,
      create: providerProcedure.mutation,
      update: providerProcedure.mutation,
      delete: providerProcedure.mutation,
    }),
    resources: router({
      list: publicProcedure.query,
      create: providerProcedure.mutation,
      delete: providerProcedure.mutation,
    }),
    members: router({
      list: publicProcedure.query,
    }),
  }),
  
  // Admin
  admin: router({
    dashboard: adminProcedure.query,
    users: router({
      list: adminProcedure.query,
      get: adminProcedure.query,
      update: adminProcedure.mutation,
      suspend: adminProcedure.mutation,
    }),
    opportunities: router({
      verify: adminProcedure.mutation,
      flag: adminProcedure.mutation,
      remove: adminProcedure.mutation,
    }),
    organizations: router({
      verify: adminProcedure.mutation,
      suspend: adminProcedure.mutation,
    }),
    settings: router({
      get: adminProcedure.query,
      update: adminProcedure.mutation,
      updateMatchingWeights: adminProcedure.mutation,
    }),
    analytics: router({
      getPlatformStats: adminProcedure.query,
      getRevenueReport: adminProcedure.query,
      getUserGrowth: adminProcedure.query,
      getOpportunityStats: adminProcedure.query,
    }),
    coins: router({
      adjustBalance: adminProcedure.mutation,
      createBundle: adminProcedure.mutation,
      updateBundle: adminProcedure.mutation,
    }),
  }),
  
  // User Activity & Analytics
  activity: router({
    log: protectedProcedure.mutation,
    getRecent: protectedProcedure.query,
  }),
});
```

---

## 14. Frontend Architecture

### 14.1 Page Structure

```
/                           → Home (landing page)
/login                      → Login
/signup                     → Signup
/forgot-password            → ForgotPassword
/reset-password             → ResetPassword

/onboarding                 → Onboarding (conversational)

/dashboard                  → Seeker Dashboard (role-aware)
/dashboard/provider         → Provider Dashboard (if activated)

/opportunities              → Opportunity search & browse
/opportunities/:category    → Category filter
/opportunity/:id            → Opportunity detail with Hub
/opportunity/:slug          → Opportunity detail by slug

/discover                   → AI-powered discovery page

/saved                      → Saved opportunities
/applications               → Application tracker
/application/:id            → Application detail

/workspace                  → Premium workspace
/workspace/collections      → Collections manager
/workspace/collections/:id  → Collection detail
/workspace/documents        → Documents list
/workspace/documents/:id    → Document editor

/ai-assistant               → AI Copilot chat

/profile                    → User profile & settings
/profile/notifications      → Notification preferences
/profile/sessions           → Session management

/provider                   → Provider activation / dashboard
/provider/opportunities     → Manage opportunities
/provider/opportunities/create   → Create opportunity
/provider/opportunities/:id/edit → Edit opportunity
/provider/campaigns         → Campaign manager
/provider/campaigns/create  → Create campaign
/provider/campaigns/:id     → Campaign detail & analytics
/provider/applications      → Review applications
/provider/applications/:id  → Application detail
/provider/organization      → Organization profile
/provider/billing           → Billing & coin wallet

/admin                      → Admin dashboard
/admin/users                → User management
/admin/opportunities        → Opportunity moderation
/admin/organizations        → Organization management
/admin/analytics            → Platform analytics
/admin/settings             → Platform settings

/pricing                    → Pricing plans
/about                      → About page
/contact                    → Contact page
/terms                      → Terms of service
/privacy                    → Privacy policy
/help                       → Help center
```

### 14.2 Component Architecture

```
src/
├── _core/
│   ├── hooks/
│   │   ├── useAuth.ts              // Auth hook
│   │   ├── useRole.ts              // Role management hook
│   │   ├── useNotifications.ts     // Notification state
│   │   ├── useWorkspace.ts         // Workspace state
│   │   └── useCopilot.ts           // AI Copilot hook
│   └── utils/
│       └── permissions.ts          // Permission helpers
│
├── components/
│   ├── ui/                          // Radix UI primitives (shadcn)
│   ├── layout/
│   │   ├── PublicLayout.tsx         // Public pages wrapper
│   │   ├── DashboardLayout.tsx      // Authenticated layout
│   │   ├── ProviderLayout.tsx       // Provider workspace layout
│   │   ├── AdminLayout.tsx          // Admin panel layout
│   │   └── RoleSwitcher.tsx         // Seeker/Provider toggle
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   ├── SignupForm.tsx
│   │   ├── GoogleButton.tsx
│   │   ├── SocialLoginButtons.tsx
│   │   └── ProtectedRoute.tsx
│   ├── onboarding/
│   │   ├── ConversationalOnboarding.tsx  // Main component
│   │   ├── OnboardingMessage.tsx         // AI message bubble
│   │   ├── OnboardingInput.tsx           // User response input
│   │   ├── OnboardingProgress.tsx        // Progress indicator
│   │   └── questions/
│   │       ├── NameQuestion.tsx
│   │       ├── InterestChips.tsx
│   │       ├── CountrySelect.tsx
│   │       ├── SkillInput.tsx
│   │       └── ...
│   ├── opportunity/
│   │   ├── OpportunityCard.tsx
│   │   ├── OpportunityList.tsx
│   │   ├── OpportunityDetail.tsx
│   │   ├── MatchScoreBadge.tsx
│   │   ├── EligibilityChecklist.tsx
│   │   └── AIOpportunitySummary.tsx
│   ├── application/
│   │   ├── ApplicationForm.tsx
│   │   ├── FormBuilder.tsx           // Drag-and-drop builder
│   │   ├── FormField.tsx
│   │   ├── ApplicationTracker.tsx
│   │   ├── ApplicationStatusBadge.tsx
│   │   └── MultiStageWizard.tsx
│   ├── campaign/
│   │   ├── CampaignCard.tsx
│   │   ├── CampaignForm.tsx
│   │   ├── CampaignAnalytics.tsx
│   │   ├── CoinBalance.tsx
│   │   ├── CoinPurchase.tsx
│   │   └── CoinTransactionList.tsx
│   ├── workspace/
│   │   ├── WorkspaceLayout.tsx
│   │   ├── CollectionCard.tsx
│   │   ├── CollectionGrid.tsx
│   │   ├── DocumentEditor.tsx
│   │   ├── ApplicationPipeline.tsx
│   │   ├── DeadlineCalendar.tsx
│   │   └── ActivityFeed.tsx
│   ├── copilot/
│   │   ├── AIChatBox.tsx
│   │   ├── SeekerCopilot.tsx
│   │   ├── ProviderCopilot.tsx
│   │   ├── AdminCopilot.tsx
│   │   ├── CopilotMessage.tsx
│   │   └── ActionButton.tsx
│   ├── notifications/
│   │   ├── NotificationCenter.tsx
│   │   ├── NotificationBell.tsx
│   │   ├── NotificationItem.tsx
│   │   └── NotificationPreferences.tsx
│   ├── hub/
│   │   ├── HubSidebar.tsx
│   │   ├── AnnouncementFeed.tsx
│   │   ├── ResourceLibrary.tsx
│   │   └── MemberList.tsx
│   └── shared/
│       ├── LoadingSpinner.tsx
│       ├── EmptyState.tsx
│       ├── ErrorState.tsx
│       ├── ConfirmDialog.tsx
│       └── SearchInput.tsx
│
├── pages/
│   ├── Login.tsx
│   ├── Signup.tsx
│   ├── ForgotPassword.tsx
│   ├── ResetPassword.tsx
│   ├── Onboarding.tsx
│   ├── Home.tsx
│   ├── Dashboard.tsx              // Role-aware dashboard
│   ├── ProviderDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── Opportunities.tsx
│   ├── OpportunityDetail.tsx
│   ├── Discover.tsx
│   ├── SavedOpportunities.tsx
│   ├── Applications.tsx
│   ├── ApplicationDetail.tsx
│   ├── Workspace.tsx
│   ├── Profile.tsx
│   ├── Settings.tsx
│   ├── CreateOpportunity.tsx
│   ├── EditOpportunity.tsx
│   ├── CampaignManager.tsx
│   ├── CampaignDetail.tsx
│   ├── CoinStore.tsx
│   ├── AIAssistant.tsx
│   ├── ProviderActivation.tsx
│   ├── OrganizationProfile.tsx
│   ├── Billing.tsx
│   ├── NotificationSettings.tsx
│   ├── SessionManager.tsx
│   ├── UserManagement.tsx (admin)
│   ├── PlatformAnalytics.tsx (admin)
│   ├── ModerationQueue.tsx (admin)
│   ├── Pricing.tsx
│   ├── About.tsx
│   ├── Contact.tsx
│   ├── Terms.tsx
│   ├── Privacy.tsx
│   ├── Help.tsx
│   └── NotFound.tsx
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useIntersectionObserver.ts
│   └── useMediaQuery.ts
│
├── lib/
│   ├── trpc.ts
│   ├── utils.ts
│   └── formatters.ts
│
├── const.ts
├── App.tsx
└── main.tsx
```

### 14.3 State Management

```typescript
// React Query cache keys
const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  profile: {
    get: (userId: number) => ['profile', userId] as const,
  },
  opportunities: {
    list: (filters: OpportunityFilters) => ['opportunities', 'list', filters] as const,
    get: (id: number) => ['opportunities', id] as const,
    getBySlug: (slug: string) => ['opportunities', 'slug', slug] as const,
    matchScore: (oppId: number) => ['opportunities', 'matchScore', oppId] as const,
  },
  saved: {
    list: () => ['saved'] as const,
  },
  applications: {
    list: () => ['applications'] as const,
    get: (id: number) => ['applications', id] as const,
  },
  campaigns: {
    list: () => ['campaigns'] as const,
    get: (id: number) => ['campaigns', id] as const,
  },
  coins: {
    wallet: () => ['coins', 'wallet'] as const,
    transactions: () => ['coins', 'transactions'] as const,
    bundles: () => ['coins', 'bundles'] as const,
  },
  workspace: {
    get: () => ['workspace'] as const,
    collections: () => ['workspace', 'collections'] as const,
    documents: () => ['workspace', 'documents'] as const,
  },
  notifications: {
    list: () => ['notifications'] as const,
    unreadCount: () => ['notifications', 'unreadCount'] as const,
  },
  hubs: {
    get: (oppId: number) => ['hubs', oppId] as const,
  },
};
```

### 14.4 Role-Aware Dashboard

```typescript
// Dashboard.tsx — Entry point that checks user role(s)
export default function Dashboard() {
  const { user } = useAuth();
  
  if (user?.role === 'admin') {
    return <AdminDashboard />;
  }
  
  return (
    <RoleSwitcher>
      {/* Default to seeker view */}
      <SeekerDashboard />
    </RoleSwitcher>
  );
}

// RoleSwitcher.tsx
export function RoleSwitcher({ children }: { children: React.ReactNode }) {
  const [activeRole, setActiveRole] = useState<'seeker' | 'provider'>('seeker');
  const { user } = useAuth();
  
  // If provider not activated, show seeker view with "Post an Opportunity" CTA
  if (!user?.providerActivated) {
    return (
      <>
        {children}
        <BannerCTA onClick={() => navigate('/provider/activate')}>
          Post an Opportunity →
        </BannerCTA>
      </>
    );
  }
  
  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveRole('seeker')}
          className={activeRole === 'seeker' ? 'active-tab' : ''}
        >
          🔍 Seeker Workspace
        </button>
        <button
          onClick={() => setActiveRole('provider')}
          className={activeRole === 'provider' ? 'active-tab' : ''}
        >
          📢 Provider Workspace
        </button>
      </div>
      {activeRole === 'seeker' ? children : <ProviderDashboard />}
    </div>
  );
}
```

---

## 15. Implementation Phases

### Phase 1: Foundation (Week 1-2)
**Data Model + Auth + Onboarding**

| Task | Files | Details |
|------|-------|---------|
| Update Prisma schema | `prisma/schema.prisma` | All new models from §2 |
| Create migration | `prisma/migrations/` | Run `npx prisma migrate dev` |
| Update shared types | `shared/types.ts` | Export new enums + interfaces |
| Update shared const | `shared/const.ts` | Add role constants, error messages |
| Enhance User model | `prisma/schema.prisma` | Add role="seeker", providerActivated, etc. |
| Add UserSession model | `prisma/schema.prisma` | Session management table |
| Add AuditLog model | `prisma/schema.prisma` | Audit trail |
| Implement RBAC middleware | `server/_core/trpc.ts` | isAuthenticated, isAdmin, isProvider, hasRole |
| Implement session management | `server/routers.ts` | `auth.sessions` router |
| Build conversational onboarding | `client/src/pages/Onboarding.tsx` | Complete rewrite with animated AI chat |
| Build onboarding components | `client/src/components/onboarding/` | Message, input, progress components |
| Update auth flows | `server/routers.ts` | Enhanced register/login with new models |
| Add forgot/reset password | `server/routers.ts` | `auth.forgotPassword`, `auth.resetPassword` |
| Update Login page | `client/src/pages/Login.tsx` | Add forgot password link, polish |
| Update Signup page | `client/src/pages/Signup.tsx` | Enhanced validation, UX polish |
| Add email verification | `server/routers.ts` | `auth.verifyEmail` |

### Phase 2: Provider + Organization (Week 3-4)

| Task | Files | Details |
|------|-------|---------|
| Organization model + CRUD | `server/routers.ts`, `server/db.ts` | `organization` router |
| Provider activation flow | `server/routers.ts`, `client/src/pages/ProviderActivation.tsx` | Modal/dedicated page |
| Provider dashboard | `client/src/pages/ProviderDashboard.tsx` | Full provider workspace |
| Organization management UI | `client/src/pages/OrganizationProfile.tsx` | Settings, members, invitations |
| Organization member invite | `server/routers.ts`, `client/src/components/InviteMember.tsx` | Email-based invites |
| Enhanced opportunity CRUD | `server/routers.ts`, `server/db.ts` | providerProcedure-based |
| OpportunityType + Category | `prisma/schema.prisma`, seed | Dynamic type system |
| Role switcher component | `client/src/components/RoleSwitcher.tsx` | Seeker/Provider toggle |
| Enhanced Dashboard | `client/src/pages/Dashboard.tsx` | Role-aware rendering |

### Phase 3: Campaigns + Coin Economy (Week 5-6)

| Task | Files | Details |
|------|-------|---------|
| Campaign model + CRUD | `server/routers.ts`, `server/db.ts` | `campaigns` router |
| Campaign types + pricing | `shared/const.ts` | Cost definitions |
| Campaign launch flow | `client/src/pages/CampaignManager.tsx` | Wizard with targeting |
| Campaign analytics | `server/routers.ts`, `client/src/components/CampaignAnalytics.tsx` | Charts and stats |
| Coin bundle model | `prisma/schema.prisma` | CoinBundle, CoinWallet, CoinTransaction |
| Coin wallet CRUD | `server/routers.ts`, `server/db.ts` | `coins` router |
| Coin purchase flow | `client/src/pages/CoinStore.tsx` | Bundle selection + Stripe |
| Coin balance display | `client/src/components/CoinBalance.tsx` | Header/sidebar widget |
| Coin spending on campaigns | Integrate with campaign creation | Deduct coins on publish |
| Stripe integration | `server/_core/stripe.ts` | Payment intents, webhooks |

### Phase 4: Applications + Forms (Week 7-8)

| Task | Files | Details |
|------|-------|---------|
| Application model + CRUD | `server/routers.ts`, `server/db.ts` | `applications` router |
| Form builder model | `prisma/schema.prisma` | OpportunityForm, FormField |
| Drag-and-drop form builder | `client/src/components/FormBuilder.tsx` | Dynamic field management |
| AI question suggestions | `server/routers.ts`, copilot integration | `copilot.provider.suggestQuestions` |
| Multi-stage application flow | `client/src/components/MultiStageWizard.tsx` | Step-by-step wizard |
| Invitation-only applications | `server/routers.ts` | Token-based invites |
| Application tracker | `client/src/pages/Applications.tsx` | Pipeline view for seekers |
| Application review UI | `client/src/pages/ApplicationDetail.tsx` | Provider review dashboard |
| Resume upload + parsing | `server/_core/storageProxy.ts` | S3 file uploads |

### Phase 5: AI Copilot (Week 9-10)

| Task | Files | Details |
|------|-------|---------|
| Seeker copilot prompts | `server/_core/copilot.ts` | System prompts + prompt builders |
| Provider copilot prompts | `server/_core/copilot.ts` | Provider-specific prompts |
| Admin copilot prompts | `server/_core/copilot.ts` | Moderation + insight prompts |
| Seeker copilot routed | `server/routers.ts` | `copilot.seeker.*` endpoints |
| Provider copilot routes | `server/routers.ts` | `copilot.provider.*` endpoints |
| Admin copilot routes | `server/routers.ts` | `copilot.admin.*` endpoints |
| Cover letter generation UI | `client/src/components/copilot/` | Seeker copilot panel |
| Resume tailoring UI | `client/src/components/copilot/` | File upload + AI processing |
| Eligibility analysis UI | `client/src/components/copilot/` | Match score enhancement |
| Interview preparation UI | `client/src/components/copilot/` | Question generation + mock |
| Provider content tools | `client/src/components/ProviderCopilot.tsx` | Rewrite, suggest, predict |
| Admin moderation tools | `client/src/components/AdminCopilot.tsx` | Scam/spam/duplicate detection |
| Legacy AIChatBox migration | Refactor → use copilot router | Backward compatibility |

### Phase 6: Workspace + Hubs + Notifications (Week 11-12)

| Task | Files | Details |
|------|-------|---------|
| Workspace model + CRUD | `server/routers.ts`, `server/db.ts` | `workspace` router |
| Workspace UI | `client/src/pages/Workspace.tsx` | Full workspace layout |
| Collections manager | `client/src/components/workspace/` | Create/edit/delete collections |
| Document editor | `client/src/components/workspace/` | Markdown editor with save |
| Application pipeline | `client/src/components/workspace/` | Visual pipeline widget |
| Deadline calendar | `client/src/components/workspace/` | Upcoming deadlines |
| Activity feed | `client/src/components/workspace/` | Chronological activity log |
| Hub model + CRUD | `server/routers.ts`, `server/db.ts` | `hubs` router |
| Hub UI | `client/src/components/hub/` | Announcements, resources, members |
| Hub join/follow | `server/routers.ts` | `hubs.join`, `hubs.leave` |
| Notification model + CRUD | `server/routers.ts`, `server/db.ts` | `notifications` router |
| Notification service | `server/_core/notification.ts` | Create + deliver |
| In-app notification center | `client/src/components/notifications/` | Bell icon + dropdown |
| Notification preferences | `client/src/pages/NotificationSettings.tsx` | Per-category toggles |
| Email notification delivery | `server/_core/email.ts` | SendGrid integration |
| Push notification preparation | `server/_core/push.ts` | Firebase setup (future) |

### Phase 7: Admin + Analytics + Polish (Week 13-14)

| Task | Files | Details |
|------|-------|---------|
| Admin dashboard | `client/src/pages/AdminDashboard.tsx` | Complete admin panel |
| User management | `client/src/pages/UserManagement.tsx` | List, search, suspend, edit |
| Opportunity moderation | `client/src/pages/ModerationQueue.tsx` | Verify/flag/remove |
| Platform analytics | `client/src/pages/PlatformAnalytics.tsx` | Charts, metrics, insights |
| Revenue reports | `server/routers.ts`, `client` | Coin purchase, subscription data |
| Admin settings | `client/src/pages/AdminSettings.tsx` | Matching weights, platform config |
| Audit log viewer | `client/src/pages/AuditLog.tsx` | Filterable activity log |
| End-to-end testing | Integration tests | Vitest + supertest |
| Performance optimization | Server + client | Query optimization, code splitting |
| Accessibility audit | All components | WCAG compliance |
| Final visual polish | All pages | Consistent design system |
| Documentation | README, API docs | Complete developer reference |

---

## Appendix: Key Design Decisions

### A.1 Why String-Based Opportunity Types Instead of Enum?

**Decision**: Use `OpportunityType` table and `opportunityTypeId` FK instead of Prisma enum.

**Rationale**: 
- Adding a new opportunity type (e.g., "Hackathon", "Incubator") requires no schema migration
- Types can have metadata (icon, description, active/inactive)
- Supports future categorization and filtering

### A.2 Why Provider Activation Instead of Seeker/Provider Split?

**Decision**: Single user account with `providerActivated: boolean` flag.

**Rationale**:
- Users should not create separate accounts for seeking and providing
- Seamless role switching from a single dashboard
- Simple activation flow (modal/one-page) instead of full registration

### A.3 Why Thread-Based Workspace Instead of Flat Saved List?

**Decision**: Workspace with collections, documents, and activity feed.

**Rationale**:
- Users need organization beyond flat "saved" list
- Collections mirror real-world mental models (folder by type/priority)
- Documents enable preparing materials (cover letters, notes) in-context
- Activity feed provides timeline awareness

### A.4 Why Announcement-Based Hubs Instead of Chat?

**Decision**: Hub as announcement + resource space, not a chat room.

**Rationale**:
- Chat rooms require moderation and create noise
- Announcements are structured, searchable, and persistent
- Resources can be organized and versioned
- Followers receive notifications only for important updates

### A.5 Why Separate Campaign and Opportunity?

**Decision**: Campaign is a promotion wrapper around one or more opportunities.

**Rationale**:
- An opportunity can be listed without a campaign (free)
- Campaigns enable promotional actions (featured, email, push)
- Campaign analytics are separate from opportunity analytics
- Multiple pricing tiers for different promotional levels

### A.6 Why Premium Workspace Instead of Free?

**Decision**: Workspace and advanced AI features require premium subscription.

**Rationale**:
- Monetization strategy: Providers pay via coins, power users pay via subscription
- Free tier: Browse, save, apply, basic AI chat
- Premium tier: Collections, documents, advanced AI (cover letters, resume optimization, interview prep)
- Sustainable business model to fund platform growth

---

