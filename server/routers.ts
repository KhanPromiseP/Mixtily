import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { createSessionToken } from "./_core/session";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import type { User } from "@prisma/client";

// Strip sensitive fields before returning a user to the client.
export function serializeUser(user: User) {
  const { passwordHash, ...safe } = user as User & { passwordHash?: string | null };
  void passwordHash;
  return safe;
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => (opts.ctx.user ? serializeUser(opts.ctx.user) : null)),

    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(6, "Password must be at least 6 characters"),
        name: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "An account with this email already exists" });
        }
        const user = await db.createEmailUser({
          email: input.email,
          password: input.password,
          name: input.name,
        });
        const token = await createSessionToken({ userId: user.id, email: user.email });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 1000 * 60 * 60 * 24 * 365 });
        return { user: serializeUser(user) };
      }),

    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await db.verifyPassword(input.email, input.password);
        if (!user) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid email or password" });
        }
        await db.markSignedIn(user.id);
        const token = await createSessionToken({ userId: user.id, email: user.email });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 1000 * 60 * 60 * 24 * 365 });
        return { user: serializeUser(user) };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User Profile Management
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      const user = ctx.user;
      return {
        user,
        profile,
      };
    }),

    update: protectedProcedure
      .input(z.object({
        location: z.string().optional(),
        country: z.string().optional(),
        remote: z.boolean().optional(),
        experienceLevel: z.enum(["student", "entry", "mid", "senior"]).optional(),
        yearsOfExperience: z.number().optional(),
        skills: z.array(z.string()).optional(),
        languages: z.array(z.string()).optional(),
        careerGoals: z.string().optional(),
        bio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const updated = await db.createOrUpdateUserProfile(ctx.user.id, input);
        return updated;
      }),

    updateOnboarding: protectedProcedure
      .input(z.object({
        interests: z.array(z.string()).optional(),
        opportunityTypes: z.array(z.string()).optional(),
        location: z.string().optional(),
        country: z.string().optional(),
        remote: z.boolean().optional(),
        experienceLevel: z.enum(["student", "entry", "mid", "senior"]).optional(),
        yearsOfExperience: z.number().optional(),
        education: z.array(z.object({
          level: z.string(),
          field: z.string(),
          institution: z.string(),
        })).optional(),
        skills: z.array(z.string()).optional(),
        languages: z.array(z.string()).optional(),
        careerGoals: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.createOrUpdateUserProfile(ctx.user.id, input);
        await db.markOnboardingCompleted(ctx.user.id);
        return profile;
      }),
  }),

  // Opportunities
  opportunities: router({
    list: publicProcedure
      .input(z.object({
        category: z.string().optional(),
        country: z.string().optional(),
        remote: z.boolean().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        const opps = await db.getOpportunities({
          category: input.category,
          country: input.country,
          remote: input.remote,
          isActive: true,
          limit: input.limit,
          offset: input.offset,
        });
        return opps;
      }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const opp = await db.getOpportunityById(input.id);
        if (!opp) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        return opp;
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        organization: z.string(),
        description: z.string(),
        category: z.enum(["job", "internship", "scholarship", "grant"]),
        location: z.string().optional(),
        country: z.string().optional(),
        remote: z.boolean().optional(),
        deadline: z.date().optional(),
        salaryMin: z.number().optional(),
        salaryMax: z.number().optional(),
        requiredSkills: z.array(z.string()).optional(),
        requiredEducation: z.array(z.string()).optional(),
        requiredExperience: z.number().optional(),
        requiredLanguages: z.array(z.string()).optional(),
        applicationUrl: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        return db.createOpportunity({
          ...input,
          createdBy: ctx.user.id,
          isActive: true,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        organization: z.string().optional(),
        description: z.string().optional(),
        category: z.enum(["job", "internship", "scholarship", "grant"]).optional(),
        location: z.string().optional(),
        country: z.string().optional(),
        remote: z.boolean().optional(),
        deadline: z.date().optional(),
        salaryMin: z.number().optional(),
        salaryMax: z.number().optional(),
        requiredSkills: z.array(z.string()).optional(),
        requiredEducation: z.array(z.string()).optional(),
        requiredExperience: z.number().optional(),
        requiredLanguages: z.array(z.string()).optional(),
        applicationUrl: z.string().optional(),
        tags: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        const { id, ...data } = input;
        return db.updateOpportunity(id, data);
      }),
  }),

  // Saved Opportunities
  saved: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getSavedOpportunities(ctx.user.id);
    }),

    save: protectedProcedure
      .input(z.object({ opportunityId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.logUserActivity(ctx.user.id, "save_opportunity", input.opportunityId);
        return db.saveOpportunity(ctx.user.id, input.opportunityId);
      }),
  }),

  // Subscriptions
  subscription: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      let sub = await db.getUserSubscription(ctx.user.id);
      if (!sub) {
        sub = await db.createUserSubscription(ctx.user.id);
      }
      return sub;
    }),
  }),

  // AI Messages
  aiChat: router({
    getHistory: protectedProcedure
      .input(z.object({ opportunityId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return db.getAIMessages(ctx.user.id, input.opportunityId);
      }),

    sendMessage: protectedProcedure
      .input(z.object({
        content: z.string(),
        messageType: z.enum(["general", "cover_letter", "cv_tailoring", "qa", "explanation", "eligibility"]),
        opportunityId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Store user message
        await db.createAIMessage({
          userId: ctx.user.id,
          opportunityId: input.opportunityId,
          role: "user",
          content: input.content,
          messageType: input.messageType,
        });

        // TODO: Call LLM API to generate response
        // For now, return a placeholder response
        const assistantMessage = await db.createAIMessage({
          userId: ctx.user.id,
          opportunityId: input.opportunityId,
          role: "assistant",
          content: "I'm the AI assistant. This feature is coming soon!",
          messageType: input.messageType,
        });

        return assistantMessage;
      }),
  }),

  // Matching Engine
  matching: router({
    getScores: protectedProcedure
      .input(z.object({ opportunityId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return db.getMatchingScores(ctx.user.id, input.opportunityId);
      }),

    calculateScores: protectedProcedure
      .input(z.object({ opportunityId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getUserProfile(ctx.user.id);
        const opportunity = await db.getOpportunityById(input.opportunityId);
        const settings = await db.getAdminSettings();

        if (!profile || !opportunity || !settings) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Calculate individual scores (0-100)
        const educationScore = calculateEducationMatch(profile, opportunity);
        const skillsScore = calculateSkillsMatch(profile, opportunity);
        const experienceScore = calculateExperienceMatch(profile, opportunity);
        const locationScore = calculateLocationMatch(profile, opportunity);
        const languageScore = calculateLanguageMatch(profile, opportunity);
        const preferencesScore = calculatePreferencesMatch(profile, opportunity);

        // Apply weights
        const weights = {
          education: Number(settings.educationWeight) / 100,
          skills: Number(settings.skillsWeight) / 100,
          experience: Number(settings.experienceWeight) / 100,
          location: Number(settings.locationWeight) / 100,
          language: Number(settings.languageWeight) / 100,
          preferences: Number(settings.preferencesWeight) / 100,
        };

        const overallScore =
          educationScore * weights.education +
          skillsScore * weights.skills +
          experienceScore * weights.experience +
          locationScore * weights.location +
          languageScore * weights.language +
          preferencesScore * weights.preferences;

        // Generate reasoning
        const reasoning = generateMatchingReasoning(
          profile,
          opportunity,
          { educationScore, skillsScore, experienceScore, locationScore, languageScore, preferencesScore }
        );

        // Get missing requirements
        const missingRequirements = getMissingRequirements(profile, opportunity);

        // Save scores
        await db.createMatchingScore({
          userId: ctx.user.id,
          opportunityId: input.opportunityId,
          overallScore: Math.round(overallScore * 100) / 100,
          educationScore,
          skillsScore,
          experienceScore,
          locationScore,
          languageScore,
          preferencesScore,
          reasoning,
          missingRequirements,
        });

        return {
          overallScore: Math.round(overallScore * 100) / 100,
          educationScore,
          skillsScore,
          experienceScore,
          locationScore,
          languageScore,
          preferencesScore,
          reasoning,
          missingRequirements,
        };
      }),
  }),
});

// Helper functions for matching calculations
function calculateEducationMatch(profile: any, opportunity: any): number {
  if (!opportunity.requiredEducation || opportunity.requiredEducation.length === 0) {
    return 100;
  }

  const userEducation = profile.education || [];
  if (userEducation.length === 0) return 0;

  const matchCount = userEducation.filter((edu: any) =>
    opportunity.requiredEducation.some((req: string) =>
      edu.level.toLowerCase().includes(req.toLowerCase()) ||
      edu.field.toLowerCase().includes(req.toLowerCase())
    )
  ).length;

  return (matchCount / opportunity.requiredEducation.length) * 100;
}

function calculateSkillsMatch(profile: any, opportunity: any): number {
  if (!opportunity.requiredSkills || opportunity.requiredSkills.length === 0) {
    return 100;
  }

  const userSkills = profile.skills || [];
  if (userSkills.length === 0) return 0;

  const matchCount = opportunity.requiredSkills.filter((req: string) =>
    userSkills.some((skill: string) =>
      skill.toLowerCase().includes(req.toLowerCase())
    )
  ).length;

  return (matchCount / opportunity.requiredSkills.length) * 100;
}

function calculateExperienceMatch(profile: any, opportunity: any): number {
  if (!opportunity.requiredExperience) {
    return 100;
  }

  const userExperience = profile.yearsOfExperience || 0;
  if (userExperience >= opportunity.requiredExperience) {
    return 100;
  }

  return (userExperience / opportunity.requiredExperience) * 100;
}

function calculateLocationMatch(profile: any, opportunity: any): number {
  if (opportunity.remote) return 100;
  if (!opportunity.country) return 100;
  if (!profile.country) return 50;

  return profile.country.toLowerCase() === opportunity.country.toLowerCase() ? 100 : 50;
}

function calculateLanguageMatch(profile: any, opportunity: any): number {
  if (!opportunity.requiredLanguages || opportunity.requiredLanguages.length === 0) {
    return 100;
  }

  const userLanguages = profile.languages || [];
  if (userLanguages.length === 0) return 0;

  const matchCount = opportunity.requiredLanguages.filter((req: string) =>
    userLanguages.some((lang: string) =>
      lang.toLowerCase().includes(req.toLowerCase())
    )
  ).length;

  return (matchCount / opportunity.requiredLanguages.length) * 100;
}

function calculatePreferencesMatch(profile: any, opportunity: any): number {
  const userTypes = profile.opportunityTypes || [];
  const userInterests = profile.interests || [];

  if (userTypes.includes(opportunity.category)) return 100;
  if (userInterests.length === 0) return 50;

  const tagMatches = (opportunity.tags || []).filter((tag: string) =>
    userInterests.some((interest: string) =>
      tag.toLowerCase().includes(interest.toLowerCase())
    )
  ).length;

  return tagMatches > 0 ? 75 : 50;
}

function generateMatchingReasoning(profile: any, opportunity: any, scores: any): string {
  const reasons = [];

  if (scores.skillsScore >= 80) {
    reasons.push("You have most of the required skills");
  }
  if (scores.experienceScore >= 80) {
    reasons.push("Your experience level matches the requirements");
  }
  if (scores.educationScore >= 80) {
    reasons.push("Your education background is a good fit");
  }
  if (scores.locationScore >= 80) {
    reasons.push("The location is suitable for you");
  }
  if (scores.languageScore >= 80) {
    reasons.push("You speak the required languages");
  }

  return reasons.length > 0
    ? reasons.join(". ")
    : "This opportunity might be a good fit for your profile";
}

function getMissingRequirements(profile: any, opportunity: any): string[] {
  const missing = [];

  if (opportunity.requiredSkills && opportunity.requiredSkills.length > 0) {
    const userSkills = profile.skills || [];
    const missingSkills = opportunity.requiredSkills.filter((req: string) =>
      !userSkills.some((skill: string) =>
        skill.toLowerCase().includes(req.toLowerCase())
      )
    );
    if (missingSkills.length > 0) {
      missing.push(`Missing skills: ${missingSkills.join(", ")}`);
    }
  }

  if (opportunity.requiredExperience && (profile.yearsOfExperience || 0) < opportunity.requiredExperience) {
    missing.push(`Need ${opportunity.requiredExperience - (profile.yearsOfExperience || 0)} more years of experience`);
  }

  if (opportunity.requiredLanguages && opportunity.requiredLanguages.length > 0) {
    const userLanguages = profile.languages || [];
    const missingLanguages = opportunity.requiredLanguages.filter((req: string) =>
      !userLanguages.some((lang: string) =>
        lang.toLowerCase().includes(req.toLowerCase())
      )
    );
    if (missingLanguages.length > 0) {
      missing.push(`Missing languages: ${missingLanguages.join(", ")}`);
    }
  }

  return missing;
}

export type AppRouter = typeof appRouter;
