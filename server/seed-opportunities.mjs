import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

// Load dotenv first
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL not set");

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const opportunities = [
  {
    title: "Senior Software Engineer",
    organization: "Google",
    category: "job",
    description: "We're looking for an experienced software engineer.",
    location: "Mountain View, CA",
    remote: true,
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    requiredEducation: ["Bachelor's in Computer Science"],
    requiredSkills: ["Python", "Java", "System Design"],
    requiredExperience: 5,
    requiredLanguages: ["English"],
    salaryMin: 180000,
    salaryMax: 250000,
    currency: "USD",
    tags: ["tech", "remote"],
    applicationUrl: "https://careers.google.com",
  },
  {
    title: "Product Manager",
    organization: "Meta",
    category: "job",
    description: "Lead product strategy for our social platform.",
    location: "Menlo Park, CA",
    remote: false,
    deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    requiredEducation: ["Bachelor's degree"],
    requiredSkills: ["Product Strategy", "Leadership"],
    requiredExperience: 3,
    requiredLanguages: ["English"],
    salaryMin: 150000,
    salaryMax: 200000,
    currency: "USD",
    tags: ["product", "tech"],
    applicationUrl: "https://careers.meta.com",
  },
  {
    title: "Data Scientist Internship",
    organization: "Microsoft",
    category: "internship",
    description: "Join our data science team.",
    location: "Seattle, WA",
    remote: true,
    deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    requiredEducation: ["Pursuing CS degree"],
    requiredSkills: ["Python", "Machine Learning"],
    requiredExperience: 0,
    requiredLanguages: ["English"],
    salaryMin: 25,
    salaryMax: 35,
    currency: "USD/hour",
    tags: ["internship", "data"],
    applicationUrl: "https://careers.microsoft.com",
  },
  {
    title: "UX/UI Designer",
    organization: "Apple",
    category: "job",
    description: "Design user interfaces for Apple products.",
    location: "Cupertino, CA",
    remote: false,
    deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
    requiredEducation: ["Bachelor's in Design"],
    requiredSkills: ["Figma", "Prototyping"],
    requiredExperience: 2,
    requiredLanguages: ["English"],
    salaryMin: 120000,
    salaryMax: 160000,
    currency: "USD",
    tags: ["design", "creative"],
    applicationUrl: "https://careers.apple.com",
  },
];

async function seed() {
  try {
    console.log("Seeding opportunities...");
    for (const opp of opportunities) {
      await prisma.opportunity.create({
        data: { ...opp, isActive: true },
      });
      console.log(`✓ Seeded: ${opp.title}`);
    }
    console.log(`✓ Seeded ${opportunities.length} opportunities!`);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();