import { prisma } from "./prisma";
import bcrypt from "bcryptjs";
import { ENV } from "./_core/env";

// ============================================================
// User / Auth helpers
// ============================================================

export async function getUserById(userId: number) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
}

export async function getUserByGoogleId(googleId: string) {
  return prisma.user.findUnique({ where: { googleId } });
}

export async function createEmailUser(input: {
  email: string;
  password: string;
  name?: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash,
      name: input.name || null,
      loginMethod: "email",
      emailVerified: false,
      lastSignedIn: new Date(),
    },
  });

  // Ensure a free subscription exists.
  await ensureSubscription(user.id);
  return user;
}

export async function createGoogleUser(input: {
  email: string;
  googleId: string;
  name?: string;
  avatarUrl?: string;
}) {
  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      googleId: input.googleId,
      name: input.name || null,
      avatarUrl: input.avatarUrl || null,
      loginMethod: "google",
      emailVerified: true,
      lastSignedIn: new Date(),
    },
  });
  await ensureSubscription(user.id);
  return user;
}

export async function linkGoogleAccount(
  userId: number,
  input: { googleId: string; avatarUrl?: string }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      googleId: input.googleId,
      avatarUrl: input.avatarUrl ?? undefined,
      emailVerified: true,
    },
  });
}

export async function verifyPassword(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user || !user.passwordHash) return null;
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return null;
  return user;
}

export async function markSignedIn(userId: number) {
  return prisma.user.update({
    where: { id: userId },
    data: { lastSignedIn: new Date() },
  });
}

// ============================================================
// Subscription
// ============================================================

export async function ensureSubscription(userId: number) {
  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.subscription.create({
    data: { userId, plan: "free", status: "active" },
  });
}

export async function getUserSubscription(userId: number) {
  return prisma.subscription.findUnique({ where: { userId } });
}

export async function createUserSubscription(userId: number) {
  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.subscription.create({
    data: { userId, plan: "free", status: "active" },
  });
}

export async function markOnboardingCompleted(userId: number) {
  return prisma.user.update({
    where: { id: userId },
    data: { onboardingCompleted: true, updatedAt: new Date() },
  });
}

// ============================================================
// User Profile
// ============================================================

export async function getUserProfile(userId: number) {
  return prisma.userProfile.findUnique({ where: { userId } });
}

export async function createOrUpdateUserProfile(userId: number, data: any) {
  const existing = await getUserProfile(userId);

  const payload: any = { ...data, updatedAt: new Date() };
  // compute profile completion
  payload.profileCompletionPercentage = computeProfileCompletion({
    ...(existing ?? {}),
    ...data,
  });

  if (existing) {
    return prisma.userProfile.update({
      where: { userId },
      data: payload,
    });
  }

  return prisma.userProfile.create({
    data: {
      userId,
      interests: [],
      opportunityTypes: [],
      education: [],
      skills: [],
      languages: [],
      ...payload,
    },
  });
}

function computeProfileCompletion(p: any): number {
  let score = 0;
  const checks: boolean[] = [
    !!p.name,
    (p.skills?.length ?? 0) > 0,
    (p.interests?.length ?? 0) > 0,
    (p.opportunityTypes?.length ?? 0) > 0,
    !!p.country || !!p.location,
    !!p.experienceLevel,
    (p.education?.length ?? 0) > 0,
    !!p.careerGoals,
  ];
  score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  return score;
}

// ============================================================
// Opportunities
// ============================================================

export async function getOpportunities(filters?: {
  category?: string;
  country?: string;
  remote?: boolean;
  isActive?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const where: any = {};
  if (filters?.category) where.category = filters.category;
  if (filters?.country) where.country = filters.country;
  if (filters?.remote !== undefined) where.remote = filters.remote;
  if (filters?.isActive !== undefined) where.isActive = filters.isActive;
  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { organization: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return prisma.opportunity.findMany({
    where,
    take: filters?.limit ?? 20,
    skip: filters?.offset ?? 0,
    orderBy: { createdAt: "desc" },
  });
}

export async function getOpportunityById(id: number) {
  return prisma.opportunity.findUnique({ where: { id } });
}

export async function createOpportunity(data: any) {
  return prisma.opportunity.create({ data });
}

export async function updateOpportunity(id: number, data: any) {
  return prisma.opportunity.update({
    where: { id },
    data: { ...data, updatedAt: new Date() },
  });
}

// ============================================================
// Saved Opportunities
// ============================================================

export async function getSavedOpportunities(userId: number) {
  const saved = await prisma.savedOpportunity.findMany({
    where: { userId },
    include: { opportunity: true },
  });
  return saved;
}

export async function saveOpportunity(userId: number, opportunityId: number) {
  const result = await prisma.savedOpportunity.upsert({
    where: { userId_opportunityId: { userId, opportunityId } },
    create: { userId, opportunityId, status: "saved" },
    update: { status: "saved", updatedAt: new Date() },
  });
  return result;
}

export async function isSaved(userId: number, opportunityId: number) {
  const rec = await prisma.savedOpportunity.findUnique({
    where: { userId_opportunityId: { userId, opportunityId } },
  });
  return Boolean(rec);
}

// ============================================================
// Matching Scores
// ============================================================

export async function getMatchingScores(userId: number, opportunityId?: number) {
  const where: any = { userId };
  if (opportunityId) where.opportunityId = opportunityId;
  return prisma.matchingScore.findMany({ where });
}

export async function createMatchingScore(data: any) {
  const result = await prisma.matchingScore.upsert({
    where: {
      userId_opportunityId: {
        userId: data.userId,
        opportunityId: data.opportunityId,
      },
    },
    create: data,
    update: data,
  });
  return result;
}

// ============================================================
// AI Messages
// ============================================================

export async function getAIMessages(userId: number, opportunityId?: number) {
  const where: any = { userId };
  if (opportunityId) where.opportunityId = opportunityId;
  return prisma.aIMessage.findMany({ where, orderBy: { createdAt: "asc" } });
}

export async function createAIMessage(data: any) {
  return prisma.aIMessage.create({ data });
}

// ============================================================
// Admin Settings
// ============================================================

export async function getAdminSettings() {
  let settings = await prisma.adminSettings.findFirst();
  if (!settings) {
    settings = await prisma.adminSettings.create({ data: {} });
  }
  return settings;
}

// ============================================================
// User Activity
// ============================================================

export async function logUserActivity(
  userId: number,
  action: string,
  opportunityId?: number,
  metadata?: any
) {
  return prisma.userActivity.create({
    data: {
      userId,
      action,
      opportunityId,
      metadata: metadata || {},
    },
  });
}