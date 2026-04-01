import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const companiesData = [
    {
      "name": "UST (UST Global)",
      "category": "MNC / Product",
      "location": "Infopark & Lulu Cyber Tower, Kochi",
      "salaryRangeLpa": "10-28",
      "domainTechStack": "Cloud, AI, Data Eng, Full Stack, Healthcare",
      "whyConsider": "HQ in Kochi, adding 3000 jobs by 2029",
      "careersWebsite": "ust.com/careers",
      "hrEmail": "careers@ust.com",
      "tier": "TIER 1: MNCs & GLOBAL IT COMPANIES - Top Pay + Benefits + Stability"
    },
    {
      "name": "TCS",
      "category": "MNC / IT Services",
      "location": "Infopark Phase 1 & 2, Kochi",
      "salaryRangeLpa": "6-20",
      "domainTechStack": "Full Stack, Cloud, AI, Cybersecurity, BFSI",
      "whyConsider": "Largest IT employer India, strong training",
      "careersWebsite": "tcs.com/careers",
      "hrEmail": "careers.tcs@tcs.com (apply via tcs.com/careers)",
      "tier": "TIER 1: MNCs & GLOBAL IT COMPANIES - Top Pay + Benefits + Stability"
    }
  ];

async function main() {
  console.log('Start seeding...');
  
  for (const c of companiesData) {
    const company = await prisma.company.upsert({
      where: { name: c.name },
      update: {},
      create: {
        name: c.name,
        category: c.category,
        location: c.location,
        salaryRangeLpa: c.salaryRangeLpa,
        domainTechStack: c.domainTechStack,
        whyConsider: c.whyConsider,
        careersWebsite: c.careersWebsite,
        hrEmail: c.hrEmail,
        tier: c.tier
      },
    });
    console.log(`Created/Updated company via seed: ${company.name}`);
  }
  
  console.log('Seeding finished.');
  
  // Note: the original JSON has ~174 companies. You can swap 'companiesData' 
  // with a JSON import to seed all 174 companies if needed.
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
