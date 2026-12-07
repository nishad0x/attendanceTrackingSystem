/**
 * CipherTrack by CipherSchools - Multi-Campus Operational Data & Time Engine
 * Supports Lovely Professional University, Chandigarh University, Chitkara University, and Thapar Institute
 */

const UNIVERSITY_PROFILES = {
  lpu: {
    id: "lpu",
    name: "Lovely Professional University",
    shortName: "LPU",
    location: "Phagwara, Punjab",
    address: "Jalandhar-Delhi G.T. Road, Phagwara, Punjab",
    logo: "assets/lpu-logo.svg",
    subtitle: "On-Campus Academic Operations",
    leadContact: "Dr. S. K. Sen (Dean of Academic Operations)",
    opsLead: "Naveen Kumar",
    hourlyRateINR: 850,
    slaTarget: 85,
    weeklyTrend: [
      { day: "Mon", punctuality: 84.2, exitIntegrity: 75.0, verified: 75 },
      { day: "Tue", punctuality: 88.9, exitIntegrity: 85.0, verified: 85 },
      { day: "Wed", punctuality: 78.9, exitIntegrity: 80.0, verified: 80 },
      { day: "Thu", punctuality: 89.5, exitIntegrity: 90.0, verified: 90 },
      { day: "Fri", punctuality: 85.0, exitIntegrity: 85.0, verified: 85 },
      { day: "Sat", punctuality: 90.0, exitIntegrity: 95.0, verified: 95 },
      { day: "Today", punctuality: null, exitIntegrity: null, verified: null }
    ]
  },
  cu: {
    id: "cu",
    name: "Chandigarh University",
    shortName: "CU",
    location: "Mohali, Punjab",
    address: "NH-05 Chandigarh-Ludhiana Highway, Gharuan, Mohali",
    logo: "assets/cu-logo.png",
    subtitle: "University Academic Operations",
    leadContact: "Prof. R. S. Bawa (Director of Academic Affairs)",
    opsLead: "Raghavendra Menon",
    hourlyRateINR: 900,
    slaTarget: 88,
    weeklyTrend: [
      { day: "Mon", punctuality: 90.0, exitIntegrity: 85.0, verified: 85 },
      { day: "Tue", punctuality: 89.5, exitIntegrity: 90.0, verified: 90 },
      { day: "Wed", punctuality: 94.7, exitIntegrity: 85.0, verified: 85 },
      { day: "Thu", punctuality: 85.0, exitIntegrity: 80.0, verified: 80 },
      { day: "Fri", punctuality: 90.0, exitIntegrity: 90.0, verified: 90 },
      { day: "Sat", punctuality: 95.0, exitIntegrity: 95.0, verified: 95 },
      { day: "Today", punctuality: null, exitIntegrity: null, verified: null }
    ]
  },
  chitkara: {
    id: "chitkara",
    name: "Chitkara University",
    shortName: "Chitkara",
    location: "Rajpura, Punjab",
    address: "Chandigarh-Patiala National Highway (NH-64), Rajpura",
    logo: "assets/chitkara-logo.svg",
    subtitle: "Academic Operations Desk",
    leadContact: "Dr. Sandeep Arora (Academic Dean)",
    opsLead: "Simran Kaur Gill",
    hourlyRateINR: 825,
    slaTarget: 85,
    weeklyTrend: [
      { day: "Mon", punctuality: 80.0, exitIntegrity: 80.0, verified: 80 },
      { day: "Tue", punctuality: 85.0, exitIntegrity: 85.0, verified: 85 },
      { day: "Wed", punctuality: 84.2, exitIntegrity: 75.0, verified: 75 },
      { day: "Thu", punctuality: 89.5, exitIntegrity: 85.0, verified: 85 },
      { day: "Fri", punctuality: 88.0, exitIntegrity: 90.0, verified: 90 },
      { day: "Sat", punctuality: 92.0, exitIntegrity: 90.0, verified: 90 },
      { day: "Today", punctuality: null, exitIntegrity: null, verified: null }
    ]
  },
  thapar: {
    id: "thapar",
    name: "Thapar Institute of Engg & Tech",
    shortName: "Thapar",
    location: "Patiala, Punjab",
    address: "Bhadson Road, Adarsh Nagar, Prem Nagar, Patiala",
    logo: "assets/thapar-logo.svg",
    subtitle: "Engineering Mentorship Desk",
    leadContact: "Dr. Ajay Batish (Dean of Academics)",
    opsLead: "Vikrant Bedi",
    hourlyRateINR: 950,
    slaTarget: 90,
    weeklyTrend: [
      { day: "Mon", punctuality: 94.4, exitIntegrity: 90.0, verified: 90 },
      { day: "Tue", punctuality: 90.0, exitIntegrity: 95.0, verified: 95 },
      { day: "Wed", punctuality: 95.0, exitIntegrity: 90.0, verified: 90 },
      { day: "Thu", punctuality: 89.5, exitIntegrity: 85.0, verified: 85 },
      { day: "Fri", punctuality: 94.7, exitIntegrity: 90.0, verified: 90 },
      { day: "Sat", punctuality: 95.0, exitIntegrity: 95.0, verified: 95 },
      { day: "Today", punctuality: null, exitIntegrity: null, verified: null }
    ]
  }
};

// ==========================================================================
// TIME PARSING, FORMATTING & HOURS CALCULATION ENGINE
// ==========================================================================

function parseTimeToMinutes(tStr) {
  if (!tStr || typeof tStr !== "string" || tStr.includes("--")) return null;
  const clean = tStr.trim().toUpperCase();
  const match = clean.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return null;

  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3];

  if (Number.isNaN(h) || Number.isNaN(m) || m < 0 || m > 59 || h < 0 || h > 23) {
    return null;
  }

  if (period === "PM" && h < 12) h += 12;
  if (period === "AM" && h === 12) h = 0;

  return h * 60 + m;
}

function formatMinutesTo12h(totalMinutes) {
  if (totalMinutes === null || totalMinutes === undefined || Number.isNaN(totalMinutes)) return "--:--";
  const clamped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  let h12 = h24 % 12;
  if (h12 === 0) h12 = 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

function format24to12(timeStr24) {
  if (!timeStr24 || timeStr24.includes("--")) return "--:--";
  const mins = parseTimeToMinutes(timeStr24);
  return mins !== null ? formatMinutesTo12h(mins) : "--:--";
}

function format12to24(timeStr12) {
  const mins = parseTimeToMinutes(timeStr12);
  if (mins === null) return "";
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function computeEffectiveHours(checkInStr, checkOutStr) {
  const inMin = parseTimeToMinutes(checkInStr);
  const outMin = parseTimeToMinutes(checkOutStr);
  if (inMin === null || outMin === null || outMin <= inMin) return 0;
  return Number(((outMin - inMin) / 60).toFixed(2));
}

function evaluatePunctuality(checkInTimeStr, scheduledTimeStr = "09:30 AM") {
  const checkInMin = parseTimeToMinutes(checkInTimeStr);
  if (checkInMin === null) {
    return {
      status: "missing",
      badgeClass: "pill-warning",
      label: "No Punch Recorded",
      diffMinutes: null
    };
  }

  const scheduledMin = parseTimeToMinutes(scheduledTimeStr) ?? 570; // 09:30 AM default
  const diff = scheduledMin - checkInMin;

  if (diff >= 0) {
    return {
      status: "on_time",
      badgeClass: "pill-success",
      label: `On Time (${diff}m early)`,
      diffMinutes: diff
    };
  } else {
    const lateBy = Math.abs(diff);
    return {
      status: "late",
      badgeClass: "pill-danger",
      label: `Late by ${lateBy}m`,
      diffMinutes: diff
    };
  }
}

function formatINR(amount) {
  const num = Math.round(Number(amount) || 0);
  return "₹" + num.toLocaleString("en-IN");
}

function getInitials(name) {
  return (name || "MN")
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0].toUpperCase())
    .join("");
}

// ==========================================================================
// BASELINE 20-MENTOR DATASET (LPU) + CAMPUS ROSTER GENERATORS
// ==========================================================================

const INITIAL_MENTORS_DATA = [
  {
    id: "MTR-101",
    name: "Dr. Aarav Sharma",
    dept: "Data Science & AI",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, AI Lab 301",
    checkIn: "09:05 AM",
    checkOut: "05:15 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.17,
    avatar: "AS",
    phone: "+91 98201 44101",
    evidence: "Manual university sign-in sheet matching classroom roll call."
  },
  {
    id: "MTR-102",
    name: "Priya Nair",
    dept: "Full Stack Web",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, Web Lab 402",
    checkIn: "09:12 AM",
    checkOut: "--:--",
    source: "Manual Entry",
    status: "missing_out",
    effectiveHours: 0,
    avatar: "PN",
    phone: "+91 98201 44102",
    evidence: "Signed morning register at 09:12 AM; omitted evening checkout column."
  },
  {
    id: "MTR-103",
    name: "Rohan Varma",
    dept: "Cloud Computing",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 36, Cloud Lab 2",
    checkIn: "09:45 AM",
    checkOut: "05:05 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 7.33,
    avatar: "RV",
    phone: "+91 98201 44103",
    evidence: "Arrived at 09:45 AM (15 mins after class start). Highway transit delay noted."
  },
  {
    id: "MTR-104",
    name: "Ananya Iyer",
    dept: "Cybersecurity",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 28, Security Lab 101",
    checkIn: "--:--",
    checkOut: "05:10 PM",
    source: "Manual Entry",
    status: "missing_in",
    effectiveHours: 0,
    avatar: "AI",
    phone: "+91 98201 44104",
    evidence: "Conducted 09:30 AM session in Block 28; forgot to log entry on attendance sheet."
  },
  {
    id: "MTR-105",
    name: "Vikramaditya Das",
    dept: "DevOps & SRE",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 36, Server Arch Lab",
    checkIn: "08:55 AM",
    checkOut: "05:05 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.17,
    avatar: "VD",
    phone: "+91 98201 44105",
    evidence: "Clean manual roster entry with university coordinator verification."
  },
  {
    id: "MTR-106",
    name: "Sneha Mukherjee",
    dept: "Mobile Development",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 32, Android Studio Lab",
    checkIn: "--:--",
    checkOut: "--:--",
    source: "Pending Entry",
    status: "absent",
    effectiveHours: 0,
    avatar: "SM",
    phone: "+91 98201 44106",
    evidence: "Zero entries on university sign-in sheet today. No leave submitted."
  },
  {
    id: "MTR-107",
    name: "Karthik Sundaram",
    dept: "Machine Learning",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, Data Mining Lab 1",
    checkIn: "09:01 AM",
    checkOut: "04:15 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 7.23,
    avatar: "KS",
    phone: "+91 98201 44107",
    evidence: "Left campus at 04:15 PM with prior academic coordinator meeting approval."
  },
  {
    id: "MTR-108",
    name: "Neha Choudhury",
    dept: "UI/UX Design",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 38, Design Studio 102",
    checkIn: "08:58 AM",
    checkOut: "05:20 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.37,
    avatar: "NC",
    phone: "+91 98201 44108",
    evidence: "Logged and countersigned by university faculty head."
  },
  {
    id: "MTR-109",
    name: "Aditya Patel",
    dept: "Product Management",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Uni-Mall Block, Seminar Hall 3",
    checkIn: "09:18 AM",
    checkOut: "--:--",
    source: "Manual Entry",
    status: "missing_out",
    effectiveHours: 0,
    avatar: "AP",
    phone: "+91 98201 44109",
    evidence: "Conducted PM capstone session; missed evening sign-out after lab."
  },
  {
    id: "MTR-110",
    name: "Meera Kulkarni",
    dept: "Business Analytics",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 14, Analytics Lab B",
    checkIn: "09:04 AM",
    checkOut: "05:08 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.07,
    avatar: "MK",
    phone: "+91 98201 44110",
    evidence: "Verified with departmental roster."
  },
  {
    id: "MTR-111",
    name: "Tanmay Joshi",
    dept: "Blockchain & Web3",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, Fintech Lab 5",
    checkIn: "09:00 AM",
    checkOut: "--:--",
    source: "Manual Entry",
    status: "missing_out",
    effectiveHours: 0,
    avatar: "TJ",
    phone: "+91 98201 44111",
    evidence: "Entered at 09:00 AM for Web3 contract session; checkout pending."
  },
  {
    id: "MTR-112",
    name: "Divya Menon",
    dept: "Data Engineering",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 36, Distributed Lab",
    checkIn: "08:50 AM",
    checkOut: "05:02 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.20,
    avatar: "DM",
    phone: "+91 98201 44112",
    evidence: "Verified complete shift attendance."
  },
  {
    id: "MTR-113",
    name: "Siddharth Rao",
    dept: "Quality Engineering",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 32, QA Automation Lab",
    checkIn: "09:38 AM",
    checkOut: "05:30 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 7.87,
    avatar: "SR",
    phone: "+91 98201 44113",
    evidence: "Punched in at 09:38 AM (8 mins late due to highway transit). Compensated after 17:00."
  },
  {
    id: "MTR-114",
    name: "Pooja Hegde",
    dept: "Soft Skills & Placement",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 25, Lecture Theatre 1",
    checkIn: "08:52 AM",
    checkOut: "05:00 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.13,
    avatar: "PH",
    phone: "+91 98201 44114",
    evidence: "Full attendance verified."
  },
  {
    id: "MTR-115",
    name: "Manish Tiwari",
    dept: "Embedded Systems",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 29, Microcontroller Lab",
    checkIn: "--:--",
    checkOut: "05:05 PM",
    source: "Manual Entry",
    status: "missing_in",
    effectiveHours: 0,
    avatar: "MT",
    phone: "+91 98201 44115",
    evidence: "Conducted robotics session after faculty coordination meeting; morning entry missing."
  },
  {
    id: "MTR-116",
    name: "Ishita Sen",
    dept: "Fintech & Quant",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 14, Economics Lab",
    checkIn: "09:08 AM",
    checkOut: "05:15 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.12,
    avatar: "IS",
    phone: "+91 98201 44116",
    evidence: "Full attendance logged on imported sheet."
  },
  {
    id: "MTR-117",
    name: "Gaurav Bhatia",
    dept: "Enterprise Java",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, Java Lab 203",
    checkIn: "09:02 AM",
    checkOut: "--:--",
    source: "Manual Entry",
    status: "missing_out",
    effectiveHours: 0,
    avatar: "GB",
    phone: "+91 98201 44117",
    evidence: "Conducted Spring Boot sprint review till 17:00 PM; forgot paper sign-out."
  },
  {
    id: "MTR-118",
    name: "Ritika Malhotra",
    dept: "Algorithm Design",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 36, Algorithms Lab 105",
    checkIn: "08:59 AM",
    checkOut: "05:00 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.02,
    avatar: "RM",
    phone: "+91 98201 44118",
    evidence: "Full day attendance verified."
  },
  {
    id: "MTR-119",
    name: "Harish Nambiar",
    dept: "Database Systems",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 34, SQL Lab 304",
    checkIn: "09:50 AM",
    checkOut: "04:40 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 6.83,
    avatar: "HN",
    phone: "+91 98201 44119",
    evidence: "Late arrival (traffic delay on NH-44) and left early at 04:40 PM."
  },
  {
    id: "MTR-120",
    name: "Swati Deshmukh",
    dept: "Technical Communication",
    assignedShift: "09:00 - 17:00",
    scheduledClassTime: "09:30 AM",
    classroom: "Block 18, Language Lab 102",
    checkIn: "08:54 AM",
    checkOut: "05:10 PM",
    source: "Imported Excel",
    status: "verified",
    effectiveHours: 8.27,
    avatar: "SD",
    phone: "+91 98201 44120",
    evidence: "Full day attendance verified."
  }
];

const CAMPUS_ROSTER_OVERRIDES = {
  cu: {
    prefix: "CU",
    rooms: [
      "Block B1, AI Computing Lab 1", "Block B2, Web Studio 204", "Block D6, Cloud Sandbox",
      "Block C1, Cyber Defense Lab", "Block B4, DevOps Cluster", "Block A2, Mobile Innovation Lab",
      "Block D2, ML Research Lab", "Block B3, Design Studio", "South Campus, Seminar Hall 1",
      "Block C3, Analytics Pod", "Block B1, Web3 Foundry", "Block D4, Data Pipeline Lab",
      "Block C2, QA Engineering Lab", "Block A1, Auditorium West", "Block E1, Embedded IoT Lab",
      "Block C4, Quant Finance Lab", "Block B2, Java Enterprise Lab", "Block D1, Algorithms Lab",
      "Block B1, SQL Core Lab", "Block A3, Comm Studio"
    ],
    names: [
      "Dr. Kabir Grewal", "Aishwarya Verma", "Pranav Jindal", "Nandini Khurana", "Harshvardhan Saini",
      "Mehakpreet Kaur", "Arjun Chatterjee", "Sanya Oberoi", "Devansh Kapoor", "Kritika Bansal",
      "Yashwant Rathore", "Tanya Srivastava", "Kunal Bhardwaj", "Rhea D'Souza", "Saurabh Mishra",
      "Niharika Sethi", "Akashdeep Singh", "Pallavi Joshi", "Varun Krishnan", "Anjali Chawla"
    ],
    checkIns: [
      "08:58 AM", "09:08 AM", "09:14 AM", "--:--", "09:02 AM",
      "09:11 AM", "09:42 AM", "08:55 AM", "09:19 AM", "09:04 AM",
      "09:07 AM", "08:51 AM", "09:16 AM", "08:59 AM", "--:--",
      "09:06 AM", "09:10 AM", "08:56 AM", "09:12 AM", "09:03 AM"
    ],
    checkOuts: [
      "05:12 PM", "--:--", "05:08 PM", "05:15 PM", "05:05 PM",
      "05:00 PM", "05:22 PM", "05:14 PM", "--:--", "05:06 PM",
      "05:11 PM", "05:02 PM", "05:09 PM", "05:01 PM", "05:04 PM",
      "05:18 PM", "--:--", "05:03 PM", "04:20 PM", "05:10 PM"
    ]
  },
  chitkara: {
    prefix: "CHK",
    rooms: [
      "Turing Block, AI Lab 102", "Newton Block, Full Stack Lab", "Galileo Block, Cloud Lab 3",
      "Edison Block, Security Hub", "Turing Block, SRE Cluster", "Picasso Block, Mobile Lab",
      "Turing Block, Data Lab 4", "Picasso Block, UX Studio", "Exploretorium Hall 2",
      "Babbage Block, BI Lab", "Turing Block, Blockchain Pod", "Galileo Block, Big Data Lab",
      "Newton Block, Testing Lab", "Aristotle Hall 101", "Edison Block, Robotics Lab",
      "Babbage Block, Quant Lab", "Newton Block, Java Core", "Turing Block, DSA Studio",
      "Galileo Block, DBMS Lab", "Aristotle Block, Comm Lab"
    ],
    names: [
      "Dr. Ritesh Malhotra", "Simranjit Sandhu", "Nikhil Kulkarni", "Aditi Saxena", "Rohanpreet Gill",
      "Shruti Bhargava", "Gautam Mahajan", "Lavanya Menon", "Vivek Deshpande", "Zoya Merchant",
      "Parthasarathi Iyer", "Komal Chaudhary", "Mayank Agarwal", "Ira Sengupta", "Dhruv Thapar",
      "Mitali Parekh", "Chirag Kaushik", "Bhavna Tomar", "Abhishek Tripathi", "Naina Bedi"
    ],
    checkIns: [
      "09:04 AM", "09:18 AM", "09:48 AM", "--:--", "08:52 AM",
      "--:--", "09:09 AM", "09:01 AM", "09:22 AM", "08:59 AM",
      "09:05 AM", "08:53 AM", "09:36 AM", "08:57 AM", "09:14 AM",
      "09:02 AM", "09:11 AM", "08:55 AM", "09:15 AM", "09:00 AM"
    ],
    checkOuts: [
      "05:10 PM", "--:--", "05:12 PM", "05:06 PM", "05:08 PM",
      "--:--", "05:00 PM", "05:16 PM", "--:--", "05:02 PM",
      "--:--", "05:04 PM", "05:25 PM", "05:00 PM", "05:09 PM",
      "05:14 PM", "--:--", "05:03 PM", "04:10 PM", "05:08 PM"
    ]
  },
  thapar: {
    prefix: "TIE",
    rooms: [
      "CSED Block, AI Lab 201", "TAN Block, Web Engg Lab", "LP-104 Cloud Research Lab",
      "CSED Block, InfoSec Lab", "E-Block, Systems Lab", "COS Complex, Mobile Studio",
      "CSED Block, ML Studio", "TAN Block, HCI Lab", "Main Auditorium Annex 2",
      "L-Block, Analytics Lab", "CSED Block, Distributed Web3", "TAN Block, Data Lab",
      "E-Block, Automation Lab", "LT-102 Lecture Hall", "E-Block, VLSI & Embedded",
      "L-Block, FinTech Lab", "CSED Block, Java Systems", "TAN Block, Comp Algorithms",
      "LP-108 Database Lab", "COS Complex, Language Lab"
    ],
    names: [
      "Dr.Siddharth Menon", "Kavya Narayanan", "Aryan Walia", "Shreya Banerjee", "Tejaswin Reddy",
      "Anushka Sharma", "Rishabh Bhandari", "Purnima Nair", "Karunakar Rao", "Diya Ahluwalia",
      "Udayveer Sekhon", "Suhani Gokhale", "Pratiksha Mohanty", "Neeladri Ghosh", "Samarth Goel",
      "Aarohi Kulkarni", "Nitin Chopra", "Vanshika Puri", "Omkar Patwardhan", "Radhika Bhat"
    ],
    checkIns: [
      "08:54 AM", "09:07 AM", "09:10 AM", "09:16 AM", "08:49 AM",
      "09:05 AM", "09:02 AM", "08:57 AM", "09:13 AM", "09:01 AM",
      "09:04 AM", "08:52 AM", "09:34 AM", "08:55 AM", "--:--",
      "09:00 AM", "09:09 AM", "08:51 AM", "09:06 AM", "08:58 AM"
    ],
    checkOuts: [
      "05:15 PM", "--:--", "05:04 PM", "05:12 PM", "05:06 PM",
      "05:05 PM", "05:01 PM", "05:18 PM", "05:10 PM", "05:07 PM",
      "--:--", "05:03 PM", "05:25 PM", "05:00 PM", "05:05 PM",
      "05:11 PM", "05:08 PM", "05:02 PM", "05:09 PM", "05:14 PM"
    ]
  }
};

function buildCampusMentors(uniKey) {
  if (uniKey === "lpu" || !CAMPUS_ROSTER_OVERRIDES[uniKey]) {
    return JSON.parse(JSON.stringify(INITIAL_MENTORS_DATA));
  }
  const spec = CAMPUS_ROSTER_OVERRIDES[uniKey];
  const profile = UNIVERSITY_PROFILES[uniKey];
  return INITIAL_MENTORS_DATA.map((base, idx) => {
    const cleanName = spec.names[idx].replace(/^Dr\./, "Dr. ").replace(/\s+/g, " ").trim();
    const checkIn = spec.checkIns[idx];
    const checkOut = spec.checkOuts[idx];
    const hasIn = !checkIn.includes("--");
    const hasOut = !checkOut.includes("--");
    let status = "verified";
    if (!hasIn && !hasOut) status = "absent";
    else if (hasIn && !hasOut) status = "missing_out";
    else if (!hasIn && hasOut) status = "missing_in";

    const hours = status === "verified" ? computeEffectiveHours(checkIn, checkOut) : 0;
    const pEval = evaluatePunctuality(checkIn, base.scheduledClassTime);
    let evidence = `Verified on ${profile.shortName} campus sheet.`;
    if (status === "missing_out") evidence = `Signed morning register at ${checkIn}; omitted evening sign-out after lab.`;
    else if (status === "missing_in") evidence = `Conducted 09:30 AM session in ${spec.rooms[idx]}; missed morning sign-in entry.`;
    else if (status === "absent") evidence = `No punch entry found on ${profile.shortName} campus register today.`;
    else if (pEval.status === "late") evidence = `Arrived at ${checkIn} (highway transit delay). Verified with coordinator.`;
    else if (hours > 0 && hours < 7.5) evidence = `Left early at ${checkOut} for academic coordination meeting.`;

    return {
      ...base,
      id: `${spec.prefix}-${201 + idx}`,
      name: cleanName,
      classroom: spec.rooms[idx],
      checkIn,
      checkOut,
      status,
      effectiveHours: hours,
      avatar: getInitials(cleanName),
      phone: `+91 98${300 + idx} 44${100 + idx}`,
      source: status === "verified" ? "Imported Excel" : (status === "absent" ? "Pending Entry" : "Manual Entry"),
      evidence
    };
  });
}

// Initial Outgoing Reminders Dispatch History Builder
function buildCampusDispatchLogs(uniKey, mentors) {
  const profile = UNIVERSITY_PROFILES[uniKey] || UNIVERSITY_PROFILES.lpu;
  const missingInMentors = mentors.filter(m => m.status === "missing_in" || m.status === "absent");
  const missingOutMentors = mentors.filter(m => m.status === "missing_out");

  const logs = [];
  missingInMentors.slice(0, 3).forEach((m, i) => {
    logs.push({
      id: `DSP-${uniKey.toUpperCase()}-10${i + 1}`,
      time: "09:16 AM",
      mentorId: m.id,
      mentorName: m.name,
      triggerType: "Pre-Class Check-In Reminder",
      channel: m.status === "absent" ? "WhatsApp + SMS" : "WhatsApp",
      status: m.status === "absent" ? "Delivered" : "Read",
      reply: m.status === "absent"
        ? "No response yet (Unreachable)"
        : `Reached ${m.classroom.split(",")[0]}, signing register now!`
    });
  });

  const onTimeCount = mentors.filter(m => evaluatePunctuality(m.checkIn, m.scheduledClassTime).status === "on_time").length;
  logs.push({
    id: `DSP-${uniKey.toUpperCase()}-DIGEST`,
    time: "09:40 AM",
    mentorId: `${profile.shortName}-LEAD`,
    mentorName: `Coordinator Digest (${profile.opsLead})`,
    triggerType: "Class Start Punctuality Digest",
    channel: "Slack + WhatsApp",
    status: "Delivered",
    reply: `Acknowledged (${onTimeCount}/${mentors.length} on time)`
  });

  missingOutMentors.slice(0, 2).forEach((m, i) => {
    logs.push({
      id: `DSP-${uniKey.toUpperCase()}-20${i + 1}`,
      time: "04:45 PM",
      mentorId: m.id,
      mentorName: m.name,
      triggerType: "Shift-End Sign-Out Advisory",
      channel: "WhatsApp",
      status: i === 0 ? "Read" : "Delivered",
      reply: i === 0 ? `Will sign out at 05:00 PM on desk sheet in ${m.classroom.split(",")[0]}` : "Understood, updating exit time"
    });
  });

  return logs;
}

function buildCampusChatThreads(uniKey, mentors) {
  const profile = UNIVERSITY_PROFILES[uniKey] || UNIVERSITY_PROFILES.lpu;
  const threads = {};
  mentors.forEach(m => {
    if (m.status === "missing_out") {
      threads[m.id] = [
        { sender: "bot", text: `Good morning ${m.name}! Your ${m.dept} session at ${profile.shortName} starts at ${m.scheduledClassTime} in ${m.classroom}. Please ensure you sign in before ${m.scheduledClassTime}.`, time: "09:10 AM" },
        { sender: "mentor", text: `Signed in at ${m.checkIn}. In lab session now!`, time: "09:14 AM" },
        { sender: "bot", text: `Shift-End Safeguard: Your shift finishes at 05:00 PM. Please record your exit punch on the ${profile.shortName} register before leaving campus.`, time: "04:45 PM" }
      ];
    } else if (m.status === "missing_in") {
      threads[m.id] = [
        { sender: "bot", text: `Hi ${m.name}! Class in ${m.classroom} began at ${m.scheduledClassTime}, but no check-in punch was recorded. Please sign the ${profile.shortName} attendance sheet.`, time: "09:35 AM" },
        { sender: "mentor", text: `In ${m.classroom}, session started on time. Signing manual register now!`, time: "09:37 AM" }
      ];
    } else if (m.status === "absent") {
      threads[m.id] = [
        { sender: "bot", text: `Hi ${m.name}! You have a ${m.dept} class scheduled at ${m.scheduledClassTime} (${m.classroom}). No attendance record found today. Please update your status.`, time: "09:20 AM" }
      ];
    }
  });
  return threads;
}

const INITIAL_DISPATCH_LOGS = buildCampusDispatchLogs("lpu", INITIAL_MENTORS_DATA);

// Sample Excel Sheet Data for the Import Feature Demo (dynamically mapped to active campus)
function getSampleImportForCampus(uniKey, mentors) {
  return mentors.map((m, idx) => ({
    id: m.id,
    name: m.name,
    dept: m.dept,
    scheduled: m.scheduledClassTime || "09:30 AM",
    in: m.checkIn.includes("--") ? (idx % 2 === 0 ? "09:15 AM" : "09:20 AM") : m.checkIn,
    out: m.checkOut.includes("--") ? "05:00 PM" : m.checkOut,
    room: m.classroom
  }));
}

const SAMPLE_EXCEL_IMPORT_DATA = getSampleImportForCampus("lpu", INITIAL_MENTORS_DATA);
