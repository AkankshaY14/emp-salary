import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../db.mjs';
import { Employee } from '../models/Employee.mjs';

const FIRST_NAMES_M = ['James', 'John', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Alexander', 'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Paul', 'Andrew', 'Joshua', 'Rajesh', 'Amit', 'Vikram', 'Sanjay', 'Arjun', 'Hiroshi', 'Kenji', 'Taro', 'Yuki', 'Lucas', 'Mateo', 'Hans', 'Stefan', 'Pierre', 'Jean'];
const FIRST_NAMES_F = ['Mary', 'Patricia', 'Jennifer', 'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen', 'Lisa', 'Nancy', 'Betty', 'Sandra', 'Ashley', 'Emily', 'Donna', 'Michelle', 'Priya', 'Ananya', 'Sunita', 'Deepa', 'Akiko', 'Sakura', 'Mei', 'Camila', 'Sophia', 'Emma', 'Helena', 'Marie', 'Chloe', 'Ingrid', 'Freya'];
const FIRST_NAMES_NB = ['Taylor', 'Jordan', 'Morgan', 'Alex', 'Sam', 'Riley', 'Avery', 'Dakota', 'Quinn', 'Rowan', 'Reese', 'Emerson', 'Skyler', 'Finley', 'Hayden', 'Kai'];

const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Sharma', 'Patel', 'Singh', 'Tanaka', 'Sato', 'Mueller', 'Schmidt', 'Dubois', 'Silva', 'Santos'];

const COUNTRIES = [
  { code: 'United States', currency: 'USD', rate: 1.0, colFactor: 1.0, weight: 0.35 },
  { code: 'United Kingdom', currency: 'GBP', rate: 1.28, colFactor: 0.82, weight: 0.15 },
  { code: 'Germany', currency: 'EUR', rate: 1.09, colFactor: 0.78, weight: 0.15 },
  { code: 'Canada', currency: 'CAD', rate: 0.74, colFactor: 0.80, weight: 0.10 },
  { code: 'Australia', currency: 'AUD', rate: 0.66, colFactor: 0.76, weight: 0.08 },
  { code: 'Japan', currency: 'JPY', rate: 0.0064, colFactor: 0.65, weight: 0.07 },
  { code: 'India', currency: 'INR', rate: 0.012, colFactor: 0.32, weight: 0.06 },
  { code: 'Brazil', currency: 'BRL', rate: 0.18, colFactor: 0.28, weight: 0.04 }
];

const DEPARTMENTS = [
  { name: 'Engineering', weight: 0.40, titles: ['Software Engineer', 'Backend Developer', 'Frontend Specialist', 'DevOps Architect', 'QA Engineer', 'Security Lead'] },
  { name: 'Product', weight: 0.15, titles: ['Product Manager', 'UX Designer', 'Product Analyst', 'Technical Program Manager'] },
  { name: 'Sales', weight: 0.15, titles: ['Account Executive', 'Sales Development Rep', 'Solutions Architect', 'Regional Director'] },
  { name: 'Marketing', weight: 0.10, titles: ['Growth Marketer', 'Content Strategist', 'SEO Lead', 'Brand Manager'] },
  { name: 'HR', weight: 0.10, titles: ['HR Business Partner', 'Talent Acquisition Recruiter', 'Compensation Specialist', 'People Ops Coordinator'] },
  { name: 'Finance', weight: 0.10, titles: ['Financial Analyst', 'Accountant', 'Controller', 'FP&A Manager'] }
];

const LEVELS = [
  { name: 'Junior', midpointUsd: 65000, weight: 0.25 },
  { name: 'Mid', midpointUsd: 98000, weight: 0.40 },
  { name: 'Senior', midpointUsd: 145000, weight: 0.22 },
  { name: 'Lead', midpointUsd: 185000, weight: 0.08 },
  { name: 'Director', midpointUsd: 240000, weight: 0.04 },
  { name: 'VP', midpointUsd: 320000, weight: 0.01 }
];

function seededRandom(seed) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function getRandomWeighted(items, seedRef) {
  const r = seededRandom(seedRef.value++);
  let sum = 0;
  for (const item of items) {
    sum += item.weight;
    if (r <= sum) return item;
  }
  return items[items.length - 1];
}

export async function seedMongoDatabase() {
  await connectDB();
  console.log('🌱 Clearing existing MongoDB employee documents...');
  await Employee.deleteMany({});

  console.log('⏳ Generating 10,000 employee documents for MongoDB...');
  const startTime = Date.now();

  const documents = [];
  const seedRef = { value: 42 };
  const TOTAL_RECORDS = 10000;

  for (let i = 1; i <= TOTAL_RECORDS; i++) {
    const id = `EMP-${10000 + i}`;
    const genderRnd = seededRandom(seedRef.value++);
    let gender = 'Female';
    let firstNameList = FIRST_NAMES_F;
    if (genderRnd < 0.49) {
      gender = 'Male';
      firstNameList = FIRST_NAMES_M;
    } else if (genderRnd > 0.96) {
      gender = 'Non-Binary';
      firstNameList = FIRST_NAMES_NB;
    }

    const firstName = firstNameList[Math.floor(seededRandom(seedRef.value++) * firstNameList.length)];
    const lastName = LAST_NAMES[Math.floor(seededRandom(seedRef.value++) * LAST_NAMES.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@acme.com`;

    const country = getRandomWeighted(COUNTRIES, seedRef);
    const department = getRandomWeighted(DEPARTMENTS, seedRef);
    const level = getRandomWeighted(LEVELS, seedRef);

    const titleInDept = department.titles[Math.floor(seededRandom(seedRef.value++) * department.titles.length)];
    const jobTitle = `${level.name} ${titleInDept}`;

    const marketMidpoint = level.midpointUsd;
    let genderMultiplier = gender === 'Female' ? 0.95 + (seededRandom(seedRef.value++) * 0.08) : 0.97 + (seededRandom(seedRef.value++) * 0.08);

    const compaRatioRaw = (0.75 + (seededRandom(seedRef.value++) * 0.45)) * genderMultiplier;
    const compaRatioPct = Math.round(compaRatioRaw * 100 * 10) / 10;

    const targetUsdSalary = Math.round((marketMidpoint * (compaRatioPct / 100)) * country.colFactor);
    const baseSalaryLocal = Math.round(targetUsdSalary / country.rate);
    const baseSalaryUsd = Math.round(baseSalaryLocal * country.rate);

    const colAdjustedMidpoint = marketMidpoint * country.colFactor;
    const compaRatio = Math.round((baseSalaryUsd / colAdjustedMidpoint) * 100 * 10) / 10;

    const bonusPct = Math.round((5 + (seededRandom(seedRef.value++) * 20)) * 10) / 10;
    const equityRnd = seededRandom(seedRef.value++);
    const equityUsd = level.name === 'Director' || level.name === 'VP' || level.name === 'Lead'
      ? Math.round(15000 + (equityRnd * 80000))
      : Math.round(equityRnd * 12000);

    const perfRnd = seededRandom(seedRef.value++);
    let perfRating = 3;
    if (perfRnd < 0.10) perfRating = 1;
    else if (perfRnd < 0.30) perfRating = 2;
    else if (perfRnd < 0.70) perfRating = 3;
    else if (perfRnd < 0.90) perfRating = 4;
    else perfRating = 5;

    const year = 2018 + Math.floor(seededRandom(seedRef.value++) * 8);
    const month = String(1 + Math.floor(seededRandom(seedRef.value++) * 12)).padStart(2, '0');
    const day = String(1 + Math.floor(seededRandom(seedRef.value++) * 28)).padStart(2, '0');
    const hireDate = `${year}-${month}-${day}`;

    documents.push({
      id, first_name: firstName, last_name: lastName, email, gender,
      country: country.code, currency: country.currency, department: department.name,
      job_title: jobTitle, job_level: level.name, base_salary_local: baseSalaryLocal,
      exchange_rate_to_usd: country.rate, base_salary_usd: baseSalaryUsd,
      bonus_percentage: bonusPct, equity_usd: equityUsd, compa_ratio: compaRatio,
      performance_rating: perfRating, hire_date: hireDate
    });
  }

  await Employee.insertMany(documents);
  const endTime = Date.now();
  console.log(`✅ Successfully inserted 10,000 employee documents into MongoDB in ${endTime - startTime}ms!`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedMongoDatabase().then(() => disconnectDB());
}
