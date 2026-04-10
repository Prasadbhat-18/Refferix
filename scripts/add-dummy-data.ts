/**
 * Script to add dummy job offers to Firestore
 * Run with: npx ts-node scripts/add-dummy-data.ts
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Sample job offers to add
const dummyOffers = [
  {
    role: "Senior React Developer",
    company: "Tech Startup Inc",
    employerName: "John Employer",
    employerId: "employer1",
    salary: "$120k - $150k",
    description: "Looking for experienced React developers to join our growing team",
    skills: ["React", "TypeScript", "Node.js"],
    location: "San Francisco, CA",
    type: "Full-time",
    createdAt: serverTimestamp(),
  },
  {
    role: "Full Stack Engineer",
    company: "Digital Solutions",
    employerName: "Sarah Manager",
    employerId: "employer2",
    salary: "$100k - $130k",
    description: "Build scalable web applications with modern tech stack",
    skills: ["JavaScript", "Python", "PostgreSQL"],
    location: "New York, NY",
    type: "Full-time",
    createdAt: serverTimestamp(),
  },
  {
    role: "Product Manager",
    company: "Innovation Labs",
    employerName: "Mike Director",
    employerId: "employer3",
    salary: "$110k - $140k",
    description: "Lead product strategy and roadmap for our flagship platform",
    skills: ["Product Strategy", "Analytics", "Leadership"],
    location: "Remote",
    type: "Full-time",
    createdAt: serverTimestamp(),
  },
  {
    role: "UI/UX Designer",
    company: "Creative Agency",
    employerName: "Emma Creative",
    employerId: "employer4",
    salary: "$80k - $110k",
    description: "Design beautiful and intuitive user interfaces for web and mobile",
    skills: ["UI Design", "Figma", "User Research"],
    location: "Los Angeles, CA",
    type: "Full-time",
    createdAt: serverTimestamp(),
  },
  {
    role: "DevOps Engineer",
    company: "Cloud Company",
    employerName: "Alex DevOps",
    employerId: "employer5",
    salary: "$130k - $160k",
    description: "Manage infrastructure and deployment pipelines for enterprise scale",
    skills: ["AWS", "Docker", "Kubernetes"],
    location: "Remote",
    type: "Full-time",
    createdAt: serverTimestamp(),
  },
];

async function addDummyOffers() {
  try {
    console.log("Starting to add dummy job offers...");
    const offerCollection = collection(db, "jobOffers");

    for (const offer of dummyOffers) {
      const docRef = await addDoc(offerCollection, offer);
      console.log(`✅ Added job offer: ${offer.role} (ID: ${docRef.id})`);
    }

    console.log(`\n✨ Successfully added ${dummyOffers.length} job offers to Firestore!`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error adding dummy data:", error);
    process.exit(1);
  }
}

addDummyOffers();
