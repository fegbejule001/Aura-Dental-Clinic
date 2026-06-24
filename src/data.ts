import { Dentist, Service } from "./types";

export const DENTISTS: Dentist[] = [
  {
    name: "Dr. Sarah Jenkins",
    role: "Lead Orthodontist & Cosmetic Specialist",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=400",
    bio: "Dr. Jenkins has over 12 years of experience craftng pristine smiles. She specializes in advanced invisible aligners, cosmetic veneers, and delicate cleanings.",
    specialties: ["Teeth Alignment", "Hygiene", "Porcelain Veneers", "Smile Contouring"]
  },
  {
    name: "Dr. Alex Mercer",
    role: "General Dentist & Endodontic Specialist",
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400",
    bio: "Dr. Mercer specializes in pain-free restoration, root canal therapy, and composite fillings. He is renowned for his extremely calm chairside approach.",
    specialties: ["Root Canal Therapy", "Restoration", "Deep Extractions", "Crowns & Bridges"]
  }
];

export const SERVICES: Service[] = [
  {
    name: "Dental Hygiene",
    duration: "60 minutes",
    priceRange: "$100 - $150",
    description: "Comprehensive scaling, professional polishing, and digital plaque scanning to foster ideal gum health.",
    features: ["Plaque Checkup", "Ultrasonic Scaling", "Prophy Polishing", "Flossing & Flouride Action"]
  },
  {
    name: "Cavity Filling",
    duration: "45 minutes",
    priceRange: "$150 - $250",
    description: "State-of-the-art biological composite restoration matched precisely to your natural enamel shade.",
    features: ["Local Anesthetic", "Safe Plaque Drilling", "Composite Resins", "Precision Bite Adjustment"]
  },
  {
    name: "Root Canal Therapy",
    duration: "90 minutes",
    priceRange: "$600 - $1200",
    description: "Pain-free gentle therapy to eradicate infection, restabilize the root chamber, and defend structural integrity.",
    features: ["X-Ray Mapping", "Infection Cleansing", "Surgical Chamber Sealing", "Temporary/Permanent Crown"]
  },
  {
    name: "Cosmetic Whitening",
    duration: "60 minutes",
    priceRange: "$290 - $450",
    description: "Clinical in-chair oxygen whitening that safety lifts deep enamel discoloration up to 8 full shades.",
    features: ["Enamel Safeguard Protection", "Active Whitening Accelerator", "Immediate Shade Comparison", "Sensitivity Treatment"]
  },
  {
    name: "Orthodontics Consultation",
    duration: "30 minutes",
    priceRange: "Free - $50",
    description: "Comprehensive consultation powered by 3D smile alignment modeling to match you to standard or clear braces.",
    features: ["3D Scan Diagnostics", "Invisible Aligners Cost Options", "Estimated Duration Modeling", "Adaptive Install Timelines"]
  }
];

export const TIME_SLOTS = [
  "08:30 AM",
  "09:30 AM",
  "10:30 AM",
  "11:30 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM"
];
