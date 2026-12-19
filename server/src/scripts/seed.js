import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Application } from '../models/Application.js';

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const sampleApplications = [
  {
    company: 'Frigga Cloud',
    role: 'Software Developer Intern',
    status: 'Interview',
    priority: 'High',
    workMode: 'Remote',
    location: 'Remote, India',
    salary: 'Stipend discussed',
    jobUrl: 'https://www.friggacloud.com',
    appliedDate: daysFromNow(-6),
    followUpDate: daysFromNow(2),
    notes: 'Building MERN stack assessment with Code0 VS Code extension.',
  },
  {
    company: 'Razorpay',
    role: 'Backend Engineering Intern',
    status: 'Applied',
    priority: 'High',
    workMode: 'Hybrid',
    location: 'Bengaluru, IN',
    salary: '₹45,000 / mo',
    jobUrl: 'https://razorpay.com/jobs/',
    appliedDate: daysFromNow(-4),
    followUpDate: daysFromNow(3),
    notes: 'Submitted referral through alumni network.',
  },
  {
    company: 'Postman',
    role: 'Full-Stack Intern',
    status: 'Saved',
    priority: 'High',
    workMode: 'Remote',
    location: 'Remote',
    salary: '₹50,000 / mo',
    jobUrl: 'https://www.postman.com/company/careers/',
    appliedDate: daysFromNow(-1),
    followUpDate: daysFromNow(1),
    notes: 'Need to tailor resume around REST API testing projects.',
  },
  {
    company: 'Zerodha',
    role: 'Web Developer Intern',
    status: 'Offer',
    priority: 'High',
    workMode: 'Onsite',
    location: 'Bengaluru, IN',
    salary: '₹40,000 / mo',
    jobUrl: 'https://zerodha.com/careers/',
    appliedDate: daysFromNow(-21),
    followUpDate: null,
    notes: 'Received offer letter — review terms before Friday.',
  },
  {
    company: 'Atlassian',
    role: 'Frontend Intern',
    status: 'Rejected',
    priority: 'Medium',
    workMode: 'Hybrid',
    location: 'Bengaluru, IN',
    salary: '₹60,000 / mo',
    jobUrl: 'https://www.atlassian.com/company/careers',
    appliedDate: daysFromNow(-18),
    followUpDate: null,
    notes: 'Feedback: strengthen accessibility & React performance testing.',
  },
  {
    company: 'Freshworks',
    role: 'Software Engineer Intern',
    status: 'Interview',
    priority: 'Medium',
    workMode: 'Hybrid',
    location: 'Chennai, IN',
    salary: '₹35,000 / mo',
    jobUrl: 'https://www.freshworks.com/company/careers/',
    appliedDate: daysFromNow(-9),
    followUpDate: daysFromNow(5),
    notes: 'Round 2 technical interview focused on MongoDB indexing and Node.js.',
  },
];

async function seed() {
  await connectDB();
  const existing = await Application.countDocuments();

  if (existing > 0) {
    console.log(`Database already has ${existing} application(s). Skipping seed to avoid duplicates.`);
    console.log('Tip: pass --reset to replace existing sample data.');
    if (!process.argv.includes('--reset')) {
      await mongoose.connection.close();
      return;
    }
    await Application.deleteMany({});
    console.log('Cleared existing applications.');
  }

  const inserted = await Application.insertMany(sampleApplications);
  console.log(`Seeded ${inserted.length} job applications successfully.`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
