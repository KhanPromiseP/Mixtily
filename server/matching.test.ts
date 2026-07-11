import { describe, it, expect } from "vitest";

/**
 * Matching Algorithm Test Suite
 * Tests the weighted scoring system with exact weights:
 * - Education: 30%
 * - Skills: 25%
 * - Experience: 20%
 * - Location: 10%
 * - Language: 10%
 * - Preferences: 5%
 */

interface UserProfile {
  education: string[];
  skills: string[];
  yearsOfExperience: number;
  location: string;
  languages: string[];
  preferences: string[];
}

interface Opportunity {
  requiredEducation: string[];
  requiredSkills: string[];
  requiredExperience: number;
  location: string;
  requiredLanguages: string[];
  tags: string[];
}

function calculateMatchScore(user: UserProfile, opportunity: Opportunity): {
  overallScore: number;
  educationScore: number;
  skillsScore: number;
  experienceScore: number;
  locationScore: number;
  languageScore: number;
  preferencesScore: number;
} {
  // Education Score (30%)
  const educationMatches = user.education.filter((edu) =>
    opportunity.requiredEducation.some((req) =>
      edu.toLowerCase().includes(req.toLowerCase()) ||
      req.toLowerCase().includes(edu.toLowerCase())
    )
  ).length;
  const educationScore =
    opportunity.requiredEducation.length > 0
      ? (educationMatches / opportunity.requiredEducation.length) * 100
      : 100;

  // Skills Score (25%)
  const skillMatches = user.skills.filter((skill) =>
    opportunity.requiredSkills.some((req) =>
      skill.toLowerCase() === req.toLowerCase()
    )
  ).length;
  const skillsScore =
    opportunity.requiredSkills.length > 0
      ? (skillMatches / opportunity.requiredSkills.length) * 100
      : 100;

  // Experience Score (20%)
  const experienceScore =
    user.yearsOfExperience >= opportunity.requiredExperience ? 100 : 
    (user.yearsOfExperience / opportunity.requiredExperience) * 100;

  // Location Score (10%)
  const locationScore =
    user.location.toLowerCase() === opportunity.location.toLowerCase() ? 100 : 50;

  // Language Score (10%)
  const languageMatches = user.languages.filter((lang) =>
    opportunity.requiredLanguages.some((req) =>
      lang.toLowerCase() === req.toLowerCase()
    )
  ).length;
  const languageScore =
    opportunity.requiredLanguages.length > 0
      ? (languageMatches / opportunity.requiredLanguages.length) * 100
      : 100;

  // Preferences Score (5%)
  const preferenceMatches = user.preferences.filter((pref) =>
    opportunity.tags.some((tag) =>
      pref.toLowerCase() === tag.toLowerCase()
    )
  ).length;
  const preferencesScore =
    user.preferences.length > 0
      ? (preferenceMatches / user.preferences.length) * 100
      : 100;

  // Calculate weighted overall score
  const overallScore =
    (educationScore * 0.3) +
    (skillsScore * 0.25) +
    (experienceScore * 0.2) +
    (locationScore * 0.1) +
    (languageScore * 0.1) +
    (preferencesScore * 0.05);

  return {
    overallScore: Math.round(overallScore),
    educationScore: Math.round(educationScore),
    skillsScore: Math.round(skillsScore),
    experienceScore: Math.round(experienceScore),
    locationScore: Math.round(locationScore),
    languageScore: Math.round(languageScore),
    preferencesScore: Math.round(preferencesScore),
  };
}

describe("Matching Algorithm", () => {
  describe("Perfect Match", () => {
    it("should score 100 for perfect match", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python", "JavaScript", "React"],
        yearsOfExperience: 5,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote", "tech"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote", "tech"],
      };

      const result = calculateMatchScore(user, opportunity);
      expect(result.overallScore).toBe(100);
    });
  });

  describe("Partial Match", () => {
    it("should score correctly with partial skill match", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python", "JavaScript"],
        yearsOfExperience: 5,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote"],
      };

      const result = calculateMatchScore(user, opportunity);
      // Skills score should be 2/3 = 66.67%
      // Overall = (100*0.3) + (66.67*0.25) + (100*0.2) + (100*0.1) + (100*0.1) + (100*0.05)
      expect(result.skillsScore).toBe(67);
      expect(result.overallScore).toBeGreaterThan(80);
      expect(result.overallScore).toBeLessThan(100);
    });
  });

  describe("Location Mismatch", () => {
    it("should score lower for location mismatch", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python", "JavaScript", "React"],
        yearsOfExperience: 5,
        location: "New York, NY",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote"],
      };

      const result = calculateMatchScore(user, opportunity);
      // Location score should be 50 (mismatch)
      // Overall = (100*0.3) + (100*0.25) + (100*0.2) + (50*0.1) + (100*0.1) + (100*0.05)
      expect(result.locationScore).toBe(50);
      expect(result.overallScore).toBeLessThan(100);
      expect(result.overallScore).toBeGreaterThan(90);
    });
  });

  describe("Experience Mismatch", () => {
    it("should score lower for insufficient experience", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python", "JavaScript", "React"],
        yearsOfExperience: 2,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote"],
      };

      const result = calculateMatchScore(user, opportunity);
      // Experience score should be 2/5 = 40%
      // Overall = (100*0.3) + (100*0.25) + (40*0.2) + (100*0.1) + (100*0.1) + (100*0.05)
      expect(result.experienceScore).toBe(40);
      expect(result.overallScore).toBeLessThan(90);
      expect(result.overallScore).toBeGreaterThan(70);
    });
  });

  describe("Weight Distribution", () => {
    it("should respect the weight distribution", () => {
      // Test that education (30%) has more impact than preferences (5%)
      const user1: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python"],
        yearsOfExperience: 0,
        location: "Remote",
        languages: ["English"],
        preferences: [],
      };

      const user2: UserProfile = {
        education: [],
        skills: ["Python"],
        yearsOfExperience: 0,
        location: "Remote",
        languages: ["English"],
        preferences: ["tech", "remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python"],
        requiredExperience: 0,
        location: "Remote",
        requiredLanguages: ["English"],
        tags: ["tech", "remote"],
      };

      const result1 = calculateMatchScore(user1, opportunity);
      const result2 = calculateMatchScore(user2, opportunity);

      // User 1 has matching education, user 2 has matching preferences
      // Education (30%) should have more impact than preferences (5%)
      expect(result1.overallScore).toBeGreaterThan(result2.overallScore);
    });
  });

  describe("Missing Requirements", () => {
    it("should identify missing education", () => {
      const user: UserProfile = {
        education: ["High School Diploma"],
        skills: ["Python", "JavaScript", "React"],
        yearsOfExperience: 5,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote"],
      };

      const result = calculateMatchScore(user, opportunity);
      expect(result.educationScore).toBe(0);
      expect(result.overallScore).toBeLessThan(100);
    });

    it("should identify missing skills", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python"],
        yearsOfExperience: 5,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: ["Bachelor's in Computer Science"],
        requiredSkills: ["Python", "JavaScript", "React"],
        requiredExperience: 5,
        location: "San Francisco, CA",
        requiredLanguages: ["English"],
        tags: ["remote"],
      };

      const result = calculateMatchScore(user, opportunity);
      expect(result.skillsScore).toBe(33);
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty requirements", () => {
      const user: UserProfile = {
        education: ["Bachelor's in Computer Science"],
        skills: ["Python"],
        yearsOfExperience: 5,
        location: "San Francisco, CA",
        languages: ["English"],
        preferences: ["remote"],
      };

      const opportunity: Opportunity = {
        requiredEducation: [],
        requiredSkills: [],
        requiredExperience: 0,
        location: "San Francisco, CA",
        requiredLanguages: [],
        tags: [],
      };

      const result = calculateMatchScore(user, opportunity);
      expect(result.overallScore).toBe(100);
    });

    it("should handle zero experience requirement", () => {
      const user: UserProfile = {
        education: [],
        skills: [],
        yearsOfExperience: 0,
        location: "Remote",
        languages: [],
        preferences: [],
      };

      const opportunity: Opportunity = {
        requiredEducation: [],
        requiredSkills: [],
        requiredExperience: 0,
        location: "Remote",
        requiredLanguages: [],
        tags: [],
      };

      const result = calculateMatchScore(user, opportunity);
      expect(result.overallScore).toBe(100);
    });
  });
});
