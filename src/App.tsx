import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Moon, 
  Sun, 
  MessageSquareCode, 
  Briefcase, 
  Heart, 
  Award,
  ChevronRight,
  Send,
  GraduationCap,
  Baby,
  Home as HomeIcon,
  Building,
  Sprout,
  Compass,
  FileText,
  Bot,
  CheckSquare,
  Clock,
  Globe,
  ExternalLink,
  ChevronDown,
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Settings,
  LogOut,
  CheckCircle2,
  Circle,
  Upload,
  RefreshCw,
  Menu,
  Mic,
  Plus,
  ArrowLeft
} from 'lucide-react'
import { useThemeContext } from './context/ThemeContext'
import type { LifeEventId } from './types'
import { callGeminiAPI } from './services/gemini'

// Mapped types for local imports
interface LifeEventData {
  id: LifeEventId | 'graduation' | 'job' | 'new_house' | 'farmer'
  title: string
  description: string
  icon: React.ReactNode
  popularProcedures: string[]
  schemeCount: number
}

const SAMPLE_PROMPTS = [
  {
    text: "I recently married. What Aadhaar updates and state documents do I need to file?",
    icon: "💍"
  },
  {
    text: "How do I register a new proprietary IT business in Maharashtra with MSME benefits?",
    icon: "🏢"
  },
  {
    text: "My father is retiring from the private sector. How do we start his EPS-95 pension?",
    icon: "👴"
  }
]

const SUGGESTIONS_MAP: Record<string, { documents: string[], schemes: string[], action: string }> = {
  marriage: {
    documents: ['Marriage Registration Form', 'Aadhaar Update Affidavit', 'PAN Card Name Sync Request'],
    schemes: ['PMEGP Subsidy Scheme (Joint business)', 'Indira Gandhi Matritva Sahyog'],
    action: 'Auto-fill Marriage Certificate drafts'
  },
  job: {
    documents: ['EPFO Form 11 (PF Sync)', 'Form 12BB (Tax declaration)', 'E-Shram Registration Form'],
    schemes: ['EPF Scheme claims', 'PM Shram Yogi Maandhan Pension'],
    action: 'Verify EPFO UAN linkage'
  },
  baby: {
    documents: ['Municipal Birth Certificate Form', 'Bal Aadhaar application', 'Sukanya Samriddhi Yojana form'],
    schemes: ['Sukanya Samriddhi (Girl Child)', 'Bal Seva Yojana benefits'],
    action: 'Pre-fill Birth Registration'
  },
  relocation: {
    documents: ['Aadhaar Self-Declaration Address', 'Vahan State Transfer (NOC)', 'Gas Connection Migration request'],
    schemes: ['One Nation One Ration Card', 'LPG Subsidy Address Sync'],
    action: 'Verify Address Registry logs'
  },
  new: {
    documents: ['Aadhaar Identity File', 'DigiLocker Integration token'],
    schemes: ['PM-Kisan Nidhi', 'Central Student Loan Subsidies'],
    action: 'Start DigiLocker verify'
  }
}

interface LifeEventDetail {
  aiSummary: string
  estTime: string
  services: Array<{ name: string; portal: string; urgency: 'High' | 'Medium' | 'Low' }>
  checklist: string[]
  timeline: Array<{ step: string; title: string; description: string; status: 'Completed' | 'In Progress' | 'Upcoming' }>
  documents: Array<{ name: string; type: string; synced: boolean; source: 'DigiLocker' | 'Manual' | 'Not Found' }>
}

const LIFE_EVENTS_DETAILS: Record<string, LifeEventDetail> = {
  graduation: {
    aiSummary: "Transitioning from university to the professional workspace. Requires syncing university transcripts into the Academic Bank of Credits (ABC) or DigiLocker, registering on national employment exchanges, and obtaining state apprenticeship tokens.",
    estTime: "7 - 10 Days",
    services: [
      { name: "Academic Degree Verification", portal: "ABC Portal", urgency: "High" },
      { name: "National Career Service Registration", portal: "Ministry of Labour", urgency: "Medium" },
      { name: "NATS Apprenticeship Token", portal: "Ministry of HRD", urgency: "Low" }
    ],
    checklist: [
      "Sync final degree certificate from DigiLocker",
      "Create National Career Service profile",
      "Map academic transcripts to ABC registry ID",
      "Apply for state unemployment allowance checks"
    ],
    timeline: [
      { step: "Step 1", title: "Degree Sync", description: "Fetch degree from university registry database", status: "Completed" },
      { step: "Step 2", title: "NCS Profile Indexing", description: "Map profile details and upload academic resume info", status: "In Progress" },
      { step: "Step 3", title: "NATS Apprenticeship Request", description: "Obtain apprentice onboarding identification token", status: "Upcoming" }
    ],
    documents: [
      { name: "Aadhaar Card", type: "Identity Proof", synced: true, source: "DigiLocker" },
      { name: "Final Degree Certificate", type: "Academic Proof", synced: true, source: "DigiLocker" },
      { name: "University Provisional Marksheet", type: "Academic Proof", synced: true, source: "DigiLocker" },
      { name: "Category Certificate (Optional)", type: "Reservation Proof", synced: false, source: "Manual" }
    ]
  },
  job: {
    aiSummary: "Onboarding into formal sector employment. Focuses on setting up public-registry retirement accounts (EPFO), synchronizing employment declarations, and updating tax compliance records.",
    estTime: "3 - 5 Days",
    services: [
      { name: "EPFO Universal Account Number Sync", portal: "EPFO Portal", urgency: "High" },
      { name: "Form 12BB Investment Declarations", portal: "Income Tax Dept", urgency: "High" },
      { name: "E-Shram Unorganised Worker Sync", portal: "Ministry of Labour", urgency: "Medium" }
    ],
    checklist: [
      "Link Aadhaar with Universal Account Number (UAN)",
      "Complete EPFO e-KYC signature validations",
      "E-file Form 11 EPFO declaration sheet",
      "Submit Form 12BB tax exemptions to employer payroll"
    ],
    timeline: [
      { step: "Step 1", title: "EPFO Profile linking", description: "Match Aadhaar identity with employer logs", status: "Completed" },
      { step: "Step 2", title: "UAN generation & e-KYC", description: "Issue active UAN token and link mobile numbers", status: "In Progress" },
      { step: "Step 3", title: "Income Tax Form 12BB submission", description: "Declare house rent and savings details to employer", status: "Upcoming" }
    ],
    documents: [
      { name: "PAN Card", type: "Tax Identity", synced: true, source: "DigiLocker" },
      { name: "Aadhaar Card", type: "Identity Proof", synced: true, source: "DigiLocker" },
      { name: "Form 11 EPFO Declaration", type: "Employment Proof", synced: false, source: "Not Found" },
      { name: "Form 16 (Previous employer)", type: "Tax Record", synced: false, source: "Not Found" }
    ]
  },
  marriage: {
    aiSummary: "Establishing a joint family registry. Governed by state compulsory marriage acts, requiring physical municipal registration, Aadhaar surname updates, and updating dependent records in utility registries.",
    estTime: "15 - 30 Days",
    services: [
      { name: "Compulsory Marriage Certificate", portal: "State Revenue Dept", urgency: "High" },
      { name: "Aadhaar Surname/Address update", portal: "UIDAI Portal", urgency: "Medium" },
      { name: "Dependents nomination updates", portal: "LIC / EPFO Portals", urgency: "Low" }
    ],
    checklist: [
      "File online application for Marriage Certificate",
      "Schedule physical verification hearing with registrar",
      "Submit self-declaration name change affidavit",
      "Link spouse name on Aadhaar and Passport records"
    ],
    timeline: [
      { step: "Step 1", title: "Online request submit", description: "Submit state portal request with wedding photographs", status: "Completed" },
      { step: "Step 2", title: "Registrar physical verification", description: "Attend office along with witnesses and certificates", status: "In Progress" },
      { step: "Step 3", title: "Surname update on Aadhaar", description: "Upload marriage certificate to UIDAI to change surname", status: "Upcoming" }
    ],
    documents: [
      { name: "Passport size photos", type: "Visual Record", synced: true, source: "DigiLocker" },
      { name: "Marriage Invitation Card", type: "Ceremony Proof", synced: false, source: "Manual" },
      { name: "Joint Affidavit", type: "Legal Declarations", synced: false, source: "Not Found" },
      { name: "Husband & Wife Aadhaar", type: "Identity Proof", synced: true, source: "DigiLocker" }
    ]
  },
  birth: {
    aiSummary: "Newborn civil profiling. Requires registering birth certificate at the municipal council, obtaining Bal Aadhaar (blue Aadhaar card), and enrolling in child developmental subsidies.",
    estTime: "10 - 14 Days",
    services: [
      { name: "Municipal Birth Registration", portal: "Local Municipal Corp", urgency: "High" },
      { name: "Bal Aadhaar Card enrollment", portal: "UIDAI Portal", urgency: "High" },
      { name: "Sukanya Samriddhi Yojana Registration", portal: "Ministry of Finance", urgency: "Medium" }
    ],
    checklist: [
      "Collect birth discharge summary from hospital",
      "File municipal birth declaration certificate request",
      "Apply for Bal Aadhaar card (Blue card for under-5)",
      "Register on national child vaccination record tracker"
    ],
    timeline: [
      { step: "Step 1", title: "Hospital discharge verification", description: "Authenticate discharge summary serial registers", status: "Completed" },
      { step: "Step 2", title: "Municipal birth certificate", description: "Register child name and parent details in local records", status: "In Progress" },
      { step: "Step 3", title: "Bal Aadhaar enrollment", description: "Schedule biometric enrollment desk appointment", status: "Upcoming" }
    ],
    documents: [
      { name: "Hospital Birth Record Slip", type: "Clinical Proof", synced: false, source: "Manual" },
      { name: "Parents Joint Aadhaar", type: "Guardianship Proof", synced: true, source: "DigiLocker" },
      { name: "Birth Registration Certificate", type: "Relationship Proof", synced: false, source: "Not Found" }
    ]
  },
  new_house: {
    aiSummary: "Recording asset transfers in the state land revenue records. Deals with registry deeds indexing, mutation updates, utility migrations, and municipal tax declarations.",
    estTime: "20 - 45 Days",
    services: [
      { name: "Land Deed Indexing & Mutation", portal: "State Revenue Dept", urgency: "High" },
      { name: "Utility connections transfer", portal: "Gas/Electricity Boards", urgency: "Medium" },
      { name: "Property Tax Assessment sync", portal: "Municipal Corp", urgency: "Medium" }
    ],
    checklist: [
      "Register sale deed at local sub-registrar office",
      "File for Land Mutation records (Khata transfer)",
      "Migrate electricity meter name details to new owner",
      "Update municipal billing records for property tax"
    ],
    timeline: [
      { step: "Step 1", title: "Sale deed execution", description: "Pay stamp duty fees and record deeds", status: "Completed" },
      { step: "Step 2", title: "Land records mutation filing", description: "File online application for land revenue record update", status: "In Progress" },
      { step: "Step 3", title: "Utility connection name change", description: "Migrate gas connections and electrical meters", status: "Upcoming" }
    ],
    documents: [
      { name: "Registered Sale Deed", type: "Asset Title Deed", synced: false, source: "Manual" },
      { name: "NOC from previous owner", type: "Clearance Proof", synced: false, source: "Manual" },
      { name: "Property Tax Receipt", type: "Financial Record", synced: false, source: "Not Found" },
      { name: "Mutation Copy", type: "Title Registry", synced: false, source: "Not Found" }
    ]
  },
  retirement: {
    aiSummary: "Transitioning to senior citizen status. Focuses on claiming provident fund balances, securing pension disbursements, and submitting digital life certificates (Jeevan Pramaan).",
    estTime: "30 - 60 Days",
    services: [
      { name: "EPS-95 Pension Claim filing", portal: "EPFO Portal", urgency: "High" },
      { name: "Jeevan Pramaan Digital Certificate", portal: "UIDAI Face Auth", urgency: "High" },
      { name: "Senior Citizen Savings Scheme (SCSS)", portal: "Post Office / Bank", urgency: "Medium" }
    ],
    checklist: [
      "Submit EPFO Form 10D pension application",
      "Sync face-biometrics on Jeevan Pramaan mobile application",
      "Transfer superannuation fund to savings plans",
      "Register senior citizen travel & health concessions"
    ],
    timeline: [
      { step: "Step 1", title: "Superannuation verification", description: "Retrieve employer certificate and payroll checks", status: "Completed" },
      { step: "Step 2", title: "Form 10D EPFO processing", description: "Verify UAN pension allocation status logs", status: "In Progress" },
      { step: "Step 3", title: "Digital life certificate", description: "Submit face auth biometric proof to disburse funds", status: "Upcoming" }
    ],
    documents: [
      { name: "EPFO Passbook records", type: "Provident Registry", synced: true, source: "DigiLocker" },
      { name: "Bank Account passbook copy", type: "Financial Proof", synced: true, source: "DigiLocker" },
      { name: "Superannuation certificate", type: "Retirement Proof", synced: false, source: "Manual" },
      { name: "Pension Payment Order (PPO)", type: "Disbursement ID", synced: false, source: "Not Found" }
    ]
  },
  business_launch: {
    aiSummary: "Incorporating and registering commercial entities. Focuses on MSME Udyam credentials, tax registration (GSTIN), local licenses, and digital signature setups.",
    estTime: "5 - 7 Days",
    services: [
      { name: "MSME Udyam registration", portal: "Ministry of MSME", urgency: "High" },
      { name: "GST Registration Portal", portal: "GST Council", urgency: "High" },
      { name: "Shop & Establishment Act licensing", portal: "Local Labour Dept", urgency: "Medium" }
    ],
    checklist: [
      "Apply for MSME Udyam collateral-free certificate",
      "Initiate corporate GSTIN application online",
      "Sync digital signature certificate (DSC) via MCA",
      "Map bank account for direct business subsidies"
    ],
    timeline: [
      { step: "Step 1", title: "Identity sync", description: "Verify PAN/Aadhaar status via MCA database logs", status: "Completed" },
      { step: "Step 2", title: "MSME certificate generation", description: "Obtain collateral-free credit eligibility certificate", status: "Completed" },
      { step: "Step 3", title: "GST registration filing", description: "File physical site verification details online", status: "In Progress" },
      { step: "Step 4", title: "Utility verification audits", description: "Sync local rent deeds and utility billing files", status: "Upcoming" }
    ],
    documents: [
      { name: "PAN Card (Individual)", type: "Tax Identity", synced: true, source: "DigiLocker" },
      { name: "Aadhaar Card", type: "Identity Proof", synced: true, source: "DigiLocker" },
      { name: "Lease Rent Agreement", type: "Address Proof", synced: false, source: "Manual" },
      { name: "MSME Certificate", type: "MSME Verification", synced: true, source: "DigiLocker" }
    ]
  },
  farmer: {
    aiSummary: "Agricultural registration and support mapping. Covers direct bank transfers (PM-Kisan), crop damage security (Fasal Bima), and chemical/soil analysis cards.",
    estTime: "3 - 5 Days",
    services: [
      { name: "PM-Kisan Samman Nidhi registration", portal: "Min. of Agriculture", urgency: "High" },
      { name: "PM Fasal Bima Yojana (PMFBY)", portal: "Agriculture Dept", urgency: "High" },
      { name: "Soil Health Card distribution", portal: "Local Agriculture Kiosk", urgency: "Medium" }
    ],
    checklist: [
      "Validate land holdings records (Khatauni/Jamabandi)",
      "Complete Aadhaar e-KYC on PM-Kisan portal",
      "Enroll crops for PMFBY insurance coverage",
      "Register bank account for DBT subsidy transfers"
    ],
    timeline: [
      { step: "Step 1", title: "Land ownership check", description: "Lookup land registry deed coordinates online", status: "Completed" },
      { step: "Step 2", title: "PM-Kisan registration & e-KYC", description: "Link Aadhaar fingerprint metrics on farmer portals", status: "In Progress" },
      { step: "Step 3", title: "Fasal Bima crop selection", description: "Map seasonal crop indexes for insurance claims", status: "Upcoming" }
    ],
    documents: [
      { name: "Land Records (Khatauni/Deed)", type: "Property Proof", synced: true, source: "DigiLocker" },
      { name: "Aadhaar card validation", type: "Identity Proof", synced: true, source: "DigiLocker" },
      { name: "Bank Passbook", type: "Financial Proof", synced: true, source: "DigiLocker" },
      { name: "Self-Declaration crop list", type: "Crop Proof", synced: false, source: "Manual" }
    ]
  }
}

interface TimelineStepData {
  id: string
  title: string
  icon: string
  color: string
  progress: number
  estTime: string
  schemes: string[]
  documents: string[]
  aiTips: string[]
}

interface SchemeData {
  id: string
  name: string
  category: 'Student' | 'Farmer' | 'Women' | 'Business' | 'Senior Citizen'
  eligibility: string
  benefits: string
  documents: string[]
  match: number
  authority: string
}

const SCHEMES_CATALOG: SchemeData[] = [
  {
    id: 'sch-1',
    name: 'PM Vidyalaxmi Central Education Loan',
    category: 'Student',
    eligibility: 'Students admitted to higher education institutes with family income below ₹8 LPA.',
    benefits: 'Collateral-free, guarantor-free education loans with 3.5% interest subvention benefits.',
    documents: ['Admission Letter', '10th/12th Marks Card', 'Family Income Certificate', 'Aadhaar Card'],
    match: 95,
    authority: 'Ministry of Education'
  },
  {
    id: 'sch-2',
    name: 'Prime Minister Research Fellowship (PMRF)',
    category: 'Student',
    eligibility: 'B.Tech/M.Sc graduates from IITs/IISc/IISERs with minimum CGPA of 8.0.',
    benefits: 'Fellowship grants starting from ₹70,000 to ₹80,005 per month plus annual research grants.',
    documents: ['Degree Marks Card', 'GATE Scorecard', 'Research Proposal draft', 'Aadhaar Card'],
    match: 78,
    authority: 'Ministry of Education'
  },
  {
    id: 'sch-3',
    name: 'PM-Kisan Samman Nidhi Yojana',
    category: 'Farmer',
    eligibility: 'Small and marginal landholder farmer families with cultivable land holdings.',
    benefits: 'Direct financial assistance of ₹6,000 per year paid in three equal quarterly installments.',
    documents: ['Land ownership records (Khatauni)', 'Aadhaar Validation', 'Bank Account passbook'],
    match: 92,
    authority: 'Ministry of Agriculture'
  },
  {
    id: 'sch-4',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'Farmer',
    eligibility: 'All farmers growing notified crops in notified areas during the season.',
    benefits: 'Low premium crop insurance coverage against natural calamities, pests, and crop failures.',
    documents: ['Land registration deed', 'Sowing Certificate', 'Bank passbook copy', 'Aadhaar Card'],
    match: 90,
    authority: 'Agriculture Ministry'
  },
  {
    id: 'sch-5',
    name: 'Sukanya Samriddhi Yojana (SSY)',
    category: 'Women',
    eligibility: 'Parents or legal guardians of girl children aged below 10 years.',
    benefits: 'High-interest saving account (currently 8.2%) with Section 80C income tax exemptions.',
    documents: ['Girl Child Birth Certificate', 'Guardian Aadhaar Card', 'Address Proof ID'],
    match: 96,
    authority: 'Ministry of Finance'
  },
  {
    id: 'sch-6',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    category: 'Women',
    eligibility: 'Pregnant women and lactating mothers for their first living child.',
    benefits: 'Direct cash transfer of ₹5,000 in three installments linked to maternal healthcare milestones.',
    documents: ['Mother Aadhaar Card', 'MCP health card', 'Bank Account Passbook'],
    match: 85,
    authority: 'Min. of Women & Child'
  },
  {
    id: 'sch-7',
    name: 'MSME Prime Minister Employment Generation Program (PMEGP)',
    category: 'Business',
    eligibility: 'Individuals aged above 18 years setting up new manufacturing or service projects.',
    benefits: 'Credit-linked capital subsidy of up to 35% on project costs up to ₹50 Lakhs.',
    documents: ['Project Report profile', 'PAN Card', 'Cast Certificate (for subsidy category)', 'Aadhaar Card'],
    match: 94,
    authority: 'Ministry of MSME'
  },
  {
    id: 'sch-8',
    name: 'CGTMSE Collateral-Free Credit',
    category: 'Business',
    eligibility: 'New and existing Micro and Small Enterprises seeking bank loans.',
    benefits: 'Access to bank credit up to ₹2 Crore without pledging physical collateral assets.',
    documents: ['MSME Registration Udyam', 'PAN Card', 'Project Report', 'Business Address Proof'],
    match: 88,
    authority: 'SIDBI'
  },
  {
    id: 'sch-9',
    name: 'Atal Pension Yojana (APY)',
    category: 'Senior Citizen',
    eligibility: 'All Indian citizens aged between 18 and 40 years (pension starts at 60).',
    benefits: 'Guaranteed minimum monthly pension of ₹1,000 to ₹5,000 after attaining age 60.',
    documents: ['Aadhaar validation', 'Savings Account auto-debit consent form'],
    match: 86,
    authority: 'Pension Regulatory (PFRDA)'
  },
  {
    id: 'sch-10',
    name: 'Senior Citizen Savings Scheme (SCSS)',
    category: 'Senior Citizen',
    eligibility: 'Individuals aged 60 years or above, or retired personnel above 55 under VRS.',
    benefits: 'Safe quarterly interest payouts (currently 8.2%) on investments up to ₹30 Lakhs.',
    documents: ['Retirement Proof docs', 'Aadhaar & PAN card copy', 'Bank account details'],
    match: 91,
    authority: 'Ministry of Finance'
  }
]

const TIMELINE_STEPS: TimelineStepData[] = [
  {
    id: 'graduation',
    title: 'Graduation',
    icon: '🎓',
    color: 'from-blue-500 to-indigo-500',
    progress: 100,
    estTime: '7 - 10 Days',
    schemes: [
      'National Career Service (NCS) Apprenticeship support',
      'PM Kaushal Vikas Yojana (PMKVY) skill subsidies',
      'Academic Bank of Credits (ABC) credit sync'
    ],
    documents: [
      'Degree Certificate or Provisional Certificate',
      'Final Consolidated Transcript marksheets',
      'College Passing / Migration Certificate'
    ],
    aiTips: [
      'Authenticate your degree via DigiLocker immediately to get your ABC ID.',
      'Register on the National Career Service portal to access government apprenticeships.'
    ]
  },
  {
    id: 'job',
    title: 'First Job',
    icon: '💼',
    color: 'from-teal-500 to-emerald-500',
    progress: 85,
    estTime: '3 - 5 Days',
    schemes: [
      'EPFO Employee Pension Scheme (EPS-95) enrollment',
      'Pradhan Mantri Shram Yogi Maandhan (PM-SYM)',
      'Income Tax exemption filing (Form 16/12BB)'
    ],
    documents: [
      'Universal Account Number (UAN) mapping card',
      'Form 12BB tax exemption declaration proof',
      'DigiLocker-linked e-PAN card file'
    ],
    aiTips: [
      'Ensure your Aadhaar name matches your employer records to avoid EPFO sync errors.',
      'Submit Form 12BB to declare tax exemption proofs early in the fiscal year.'
    ]
  },
  {
    id: 'marriage',
    title: 'Marriage',
    icon: '💍',
    color: 'from-pink-500 to-rose-500',
    progress: 60,
    estTime: '15 - 30 Days',
    schemes: [
      'PMEGP Credit Linkage (Joint business ownership)',
      'State Compulsory Marriage incentive rewards',
      'Joint Housing registry concessions'
    ],
    documents: [
      'Compulsory Marriage Certificate registration form',
      'Joint marriage photograph & witness affidavits',
      'Aadhaar surname update declaration proof'
    ],
    aiTips: [
      'Register the marriage compulsory in the state portal where it took place.',
      'File the name-change Aadhaar update after receiving the marriage certificate.'
    ]
  },
  {
    id: 'new_home',
    title: 'New Home',
    icon: '🏠',
    color: 'from-amber-500 to-orange-500',
    progress: 30,
    estTime: '5 - 10 Days',
    schemes: [
      'Pradhan Mantri Awas Yojana (PMAY) Credit Linked Subsidy',
      'State stamp duty concessions for female registry',
      'One Nation One Ration Card address migration'
    ],
    documents: [
      'Registered Sale Deed / Lease Agreement',
      'Aadhaar Self-Declaration Address Change file',
      'Utility (Gas / Electricity) transfer NOC'
    ],
    aiTips: [
      'Submit your registered sale deed to claim PMAY home loan subsidy benefits.',
      'Update your gas distributor address registry before shifting to secure subsidy sync.'
    ]
  },
  {
    id: 'baby',
    title: 'New Baby',
    icon: '👶',
    color: 'from-purple-500 to-indigo-500',
    progress: 0,
    estTime: '7 - 15 Days',
    schemes: [
      'Sukanya Samriddhi Yojana (Girl child saving incentives)',
      'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
      'National Child Health Immunization coverage'
    ],
    documents: [
      'Hospital Birth Summary docket',
      'Municipal Birth Certificate application',
      'Bal Aadhaar Card (biometric exempt profile)'
    ],
    aiTips: [
      'File the municipal birth certificate application within 21 days of birth.',
      'Enroll in Sukanya Samriddhi Yojana immediately if you have a girl child to maximize compounding.'
    ]
  },
  {
    id: 'retirement',
    title: 'Retirement',
    icon: '👴',
    color: 'from-slate-500 to-slate-700',
    progress: 0,
    estTime: '30 - 45 Days',
    schemes: [
      'EPFO Pension scheme claim (Form 10D)',
      'Senior Citizen Savings Scheme (SCSS)',
      'Jeevan Pramaan Digital Life Certificate'
    ],
    documents: [
      'EPF Pension Claim Form 10D file',
      'Jeevan Pramaan biometric life certificate token',
      'Senior Citizen Identity Card application'
    ],
    aiTips: [
      'Link your Aadhaar-biometrics to Jeevan Pramaan for paperless life verification.',
      'File EPFO Form 10D at least 30 days prior to retirement to ensure smooth transfers.'
    ]
  }
]

export default function App() {
  const { toggleTheme, isDark } = useThemeContext()
  const [viewMode, setViewMode] = useState<'landing' | 'dashboard'>('landing')
  const [sidebarTab, setSidebarTab] = useState<'dashboard' | 'chat' | 'events' | 'timeline' | 'documents' | 'schemes' | 'settings'>('dashboard')
  const [promptText, setPromptText] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null)
  const [activeEventDetailsId, setActiveEventDetailsId] = useState<string | null>(null)
  const [activeTimelineModalId, setActiveTimelineModalId] = useState<string | null>(null)
  const [schemeSearch, setSchemeSearch] = useState('')
  const [selectedSchemeCategory, setSelectedSchemeCategory] = useState<string>('All')
  const [simulatedChatOpen, setSimulatedChatOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  
  // Dashboard states
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Upload Business Rent Agreement / Proof of Address', checked: false, priority: 'High', due: 'Today' },
    { id: 2, text: 'Sync Digital Signature Certificate (DSC) on MCA portal', checked: true, priority: 'Medium', due: 'Completed' },
    { id: 3, text: 'E-Verify MSME Udyam details via PAN database', checked: true, priority: 'High', due: 'Completed' },
    { id: 4, text: 'Submit GSTIN application and schedule Aadhaar authentication', checked: false, priority: 'High', due: 'Tomorrow' },
    { id: 5, text: 'Map corporate bank account for Direct Benefit Transfers (DBT)', checked: false, priority: 'Low', due: 'In 3 days' }
  ])

  const [documents, setDocuments] = useState([
    { id: 'doc-1', name: 'PAN Card (Individual)', category: 'Identity', linked: true, source: 'DigiLocker', date: '2026-06-12' },
    { id: 'doc-2', name: 'Aadhaar Card', category: 'Identity', linked: true, source: 'DigiLocker', date: '2026-06-12' },
    { id: 'doc-3', name: 'Lease Agreement', category: 'Proof of Address', linked: false, source: 'Manual Upload', date: 'Pending' },
    { id: 'doc-4', name: 'MSME Certificate', category: 'Business License', linked: true, source: 'Govt Portal', date: '2026-07-01' }
  ])

  const [schemes] = useState([
    { id: 'sch-1', name: 'PMEGP Subsidy Scheme', description: 'Credit-linked subsidy of up to 35% for launching new manufacturing/service ventures.', match: 94, authority: 'MSME Ministry' },
    { id: 'sch-2', name: 'CGTMSE Collateral-Free Credit', description: 'Access up to ₹2 Crore in banking credits without pledging any physical collateral assets.', match: 88, authority: 'SIDBI' },
    { id: 'sch-3', name: 'ASPIRE Scheme', description: 'Funding incentives to establish technical enterprise incubators in rural districts.', match: 72, authority: 'Govt of India' }
  ])

  // AI Chat Assistant 3-Column States & Data Maps
  const [activeChatId, setActiveChatId] = useState<string>('marriage')
  const [activeCategory, setActiveCategory] = useState<string>('marriage')
  const [isTyping, setIsTyping] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  
  const [chatSessions] = useState([
    { id: 'marriage', title: '💍 Marriage Documentation', category: 'marriage' },
    { id: 'job', title: '💼 First Job Setup', category: 'job' },
    { id: 'baby', title: '👶 Baby Registration', category: 'birth' },
    { id: 'relocation', title: '🚚 Relocating Address Update', category: 'relocation' }
  ])

  interface ChatMessage {
    role: 'user' | 'assistant'
    text: string
    isAiResponseCard?: boolean
    isGeminiResponse?: boolean
    cardData?: {
      eventTitle?: string
      congratsText?: string
      summary?: string
      services?: string[]
      checklist?: string[]
      requiredDocuments?: string[]
      governmentSchemes?: string[]
      helpfulTips?: string[]
      timeline?: Array<{ title: string; status: string; duration?: string }>
      processingTime?: string
    }
  }

  const [chatHistories, setChatHistories] = useState<Record<string, Array<ChatMessage>>>({
    marriage: [
      { role: 'assistant', text: "Hello! Congratulations on your marriage. I can help you register your marriage, update your surname on Aadhaar, and synchronise your documents. Let's start by configuring your documentation checklist." },
      { role: 'user', text: "I got married." },
      {
        role: 'assistant',
        text: "Congratulations! I have mapped your transition workflow for Marriage & Family below. You can download the full PDF checklist and track the required portals directly.",
        isAiResponseCard: true,
        cardData: {
          eventTitle: "Marriage & Family Transition",
          congratsText: "Congratulations on your Marriage! 🎉",
          services: ["Marriage Certificate", "Aadhaar Update", "Passport Update", "Bank KYC", "PAN Nominee"],
          checklist: [
            "Submit Compulsory Marriage Registration Form",
            "Obtain state marriage registrar certificate",
            "File self-declaration name-change affidavit",
            "Update spouse name on central Aadhaar identity vault"
          ],
          timeline: [
            { title: "Registrar filing submitted", status: "Completed", duration: "Day 1" },
            { title: "Witness physical signature verify", status: "In Progress", duration: "Day 7" },
            { title: "Certificate generation & vault upload", status: "Upcoming", duration: "Day 15" },
            { title: "Aadhaar e-KYC update sync", status: "Upcoming", duration: "Day 25" }
          ],
          processingTime: "15 - 30 Days"
        }
      }
    ],
    job: [
      { role: 'assistant', text: "Welcome to your first job! Let's get your EPFO setup, link your Universal Account Number (UAN), and configure tax declaration proofs. How can I assist you today?" },
      { role: 'user', text: "I got my first job." },
      {
        role: 'assistant',
        text: "Welcome to your first job! I have generated your professional onboarding documentation path below. Set up your EPFO accounts and register forms.",
        isAiResponseCard: true,
        cardData: {
          eventTitle: "First Job Entry",
          congratsText: "Congratulations on your First Job! 💼",
          services: ["EPFO UAN Generation", "Aadhaar-UAN Linkage verification", "Form 12BB Tax Declaration", "Corporate NPS Enrollment"],
          checklist: [
            "Link Aadhaar fingerprint metrics on EPFO",
            "Fill tax exemption declarations in Form 12BB",
            "Sync EPFO account with DigiLocker directory",
            "Establish corporate bank salary account"
          ],
          timeline: [
            { title: "EPFO UAN setup request", status: "Completed", duration: "Day 1" },
            { title: "UAN linking e-KYC verification", status: "Completed", duration: "Day 2" },
            { title: "Employer verification & PF sync", status: "In Progress", duration: "Day 5" },
            { title: "Exemption declaration approval", status: "Upcoming", duration: "Day 30" }
          ],
          processingTime: "3 - 5 Days"
        }
      }
    ],
    baby: [
      { role: 'assistant', text: "Congratulations on the new baby! I will help you file the municipal birth certificate, obtain a Bal Aadhaar card, and check national immunization support schemes. Let me know what you need." },
      { role: 'user', text: "My baby was born." },
      {
        role: 'assistant',
        text: "Congratulations! To sync baby records: I have created the civic registration workflow map below.",
        isAiResponseCard: true,
        cardData: {
          eventTitle: "Birth Registration",
          congratsText: "Congratulations on your New Baby! 👶",
          services: ["Municipal Birth Certificate", "Bal Aadhaar (Under 5) Register", "Sukanya Samriddhi Saving account", "National Child Health Program"],
          checklist: [
            "Retrieve birth summary from hospital record",
            "File Birth Registration on municipal portal",
            "Obtain Bal Aadhaar fingerprint exempt card",
            "Initiate post office SSY saving scheme"
          ],
          timeline: [
            { title: "Hospital registry record verified", status: "Completed", duration: "Day 1" },
            { title: "Birth certificate issuance", status: "In Progress", duration: "Day 7" },
            { title: "Bal Aadhaar registration", status: "Upcoming", duration: "Day 15" },
            { title: "Saving account setup", status: "Upcoming", duration: "Day 20" }
          ],
          processingTime: "7 - 15 Days"
        }
      }
    ],
    relocation: [
      { role: 'assistant', text: "Shifting to a new city? I can update your central address registry files (Aadhaar, passport, gas connections) and help relocate vehicle registers. Where are you moving from/to?" },
      { role: 'user', text: "I shifted to a new city." },
      {
        role: 'assistant',
        text: "Relocating checklist generated! Track your address sync and connections transfer status.",
        isAiResponseCard: true,
        cardData: {
          eventTitle: "Address Relocation",
          congratsText: "Address Relocation Map 🚚",
          services: ["Aadhaar Address Update", "LPG Connection Migration", "Vahan Vehicle NOC", "Gas Connection address transfer"],
          checklist: [
            "Draft online lease agreement or collect utility proof",
            "Submit address change update request on Aadhaar portal",
            "Transfer gas connection through state distributor",
            "Request state-to-state NOC for Vahan vehicle register"
          ],
          timeline: [
            { title: "Lease/rent agreement validation", status: "Completed", duration: "Day 1" },
            { title: "Aadhaar address validation approval", status: "In Progress", duration: "Day 3" },
            { title: "LPG distributor connection transfer", status: "Upcoming", duration: "Day 7" },
            { title: "Vahan NOC registration request", status: "Upcoming", duration: "Day 15" }
          ],
          processingTime: "5 - 10 Days"
        }
      }
    ],
    new: []
  })

  // Chat History state (used in floating chat)
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant', text: string }>>([
    { 
      role: 'assistant', 
      text: "Namaste! I am JeevanAI, your dedicated government workflow assistant. Let know what life change you are going through (e.g., getting married, starting a business, or retiring), and I will outline your custom document checklists and government scheme eligibilities." 
    }
  ])

  const chatEndRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory, chatHistories, activeChatId])

  // Scroll handler for landing navbar links
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  // Toggle tasks check
  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, checked: !t.checked } : t))
  }

  // Simulated Voice Input trigger
  const startSimulatedVoiceInput = () => {
    if (isRecording) return
    setIsRecording(true)
    
    setTimeout(() => {
      const choices = [
        "I got married.",
        "I got my first job.",
        "My baby was born.",
        "I shifted to a new city."
      ]
      const randomPrompt = choices[Math.floor(Math.random() * choices.length)]
      
      setPromptText(randomPrompt)
      setIsRecording(false)
      
      setTimeout(() => {
        handleSendPrompt(randomPrompt)
      }, 600)
    }, 2200)
  }

  const handleSendPrompt = async (textToSubmit?: string) => {
    const finalVal = textToSubmit || promptText
    if (!finalVal.trim()) return

    const userMessage = { role: 'user' as const, text: finalVal }
    
    // Check if we are in Dashboard Chat Mode
    if (viewMode === 'dashboard' && sidebarTab === 'chat') {
      const lower = finalVal.toLowerCase()
      if (lower.includes('marry') || lower.includes('marriage') || lower.includes('married')) {
        setActiveCategory('marriage')
      } else if (lower.includes('job') || lower.includes('first job')) {
        setActiveCategory('job')
      } else if (lower.includes('baby') || lower.includes('born') || lower.includes('birth')) {
        setActiveCategory('baby')
      } else if (lower.includes('shift') || lower.includes('city') || lower.includes('move') || lower.includes('relocat')) {
        setActiveCategory('relocation')
      }

      const currentHistory = chatHistories[activeChatId] || []
      const updatedHistory = [...currentHistory, userMessage]
      
      setChatHistories(prev => ({
        ...prev,
        [activeChatId]: updatedHistory
      }))
      
      setPromptText('')
      setIsTyping(true)

      // Try Gemini API first, fall back to hardcoded responses
      try {
        const geminiResult = await callGeminiAPI(finalVal)
        
        if (geminiResult) {
          // Gemini API returned a valid response
          setChatHistories(prev => ({
            ...prev,
            [activeChatId]: [
              ...updatedHistory,
              { 
                role: 'assistant', 
                text: geminiResult.summary,
                isAiResponseCard: true,
                isGeminiResponse: true,
                cardData: {
                  eventTitle: geminiResult.eventTitle,
                  congratsText: geminiResult.congratsText,
                  summary: geminiResult.summary,
                  services: geminiResult.requiredGovernmentServices,
                  checklist: geminiResult.requiredDocuments,
                  requiredDocuments: geminiResult.requiredDocuments,
                  governmentSchemes: geminiResult.governmentSchemes,
                  helpfulTips: geminiResult.helpfulTips,
                  timeline: geminiResult.timeline,
                  processingTime: geminiResult.estimatedProcessingTime
                }
              }
            ]
          }))
          setIsTyping(false)
          return
        }
      } catch (err) {
        console.warn('Gemini API failed, using fallback responses:', err)
      }

      // Fallback: hardcoded responses when Gemini is unavailable
      const fallbackLower = finalVal.toLowerCase()
      let responseText = `I've analyzed your query regarding "${finalVal}". Under Indian administrative guidelines, this requires filing specific forms. Would you like me to pull up the draft forms from DigiLocker and map out your step-by-step procedure?`
      let isCard = false
      let cardData: ChatMessage['cardData'] = {}

      if (fallbackLower.includes('marry') || fallbackLower.includes('marriage') || fallbackLower.includes('married')) {
        isCard = true
        responseText = "Congratulations! I have mapped your transition workflow for Marriage & Family below. You can download the full PDF checklist and track the required portals directly."
        cardData = {
          eventTitle: "Marriage & Family Transition",
          congratsText: "Congratulations on your Marriage! 🎉",
          services: ["Marriage Certificate", "Aadhaar Update", "Passport Update", "Bank KYC", "PAN Nominee"],
          checklist: [
            "Submit Compulsory Marriage Registration Form",
            "Obtain state marriage registrar certificate",
            "File self-declaration name-change affidavit",
            "Update spouse name on central Aadhaar identity vault"
          ],
          timeline: [
            { title: "Registrar filing submitted", status: "Completed", duration: "Day 1" },
            { title: "Witness physical signature verify", status: "In Progress", duration: "Day 7" },
            { title: "Certificate generation & vault upload", status: "Upcoming", duration: "Day 15" },
            { title: "Aadhaar e-KYC update sync", status: "Upcoming", duration: "Day 25" }
          ],
          processingTime: "15 - 30 Days"
        }
      } else if (fallbackLower.includes('job') || fallbackLower.includes('first job')) {
        isCard = true
        responseText = "Welcome to your first job! I have generated your professional onboarding documentation path below. Set up your EPFO accounts and register forms."
        cardData = {
          eventTitle: "First Job Entry",
          congratsText: "Congratulations on your First Job! 💼",
          services: ["EPFO UAN Generation", "Aadhaar-UAN Linkage verification", "Form 12BB Tax Declaration", "Corporate NPS Enrollment"],
          checklist: [
            "Link Aadhaar fingerprint metrics on EPFO",
            "Fill tax exemption declarations in Form 12BB",
            "Sync EPFO account with DigiLocker directory",
            "Establish corporate bank salary account"
          ],
          timeline: [
            { title: "EPFO UAN setup request", status: "Completed", duration: "Day 1" },
            { title: "UAN linking e-KYC verification", status: "Completed", duration: "Day 2" },
            { title: "Employer verification & PF sync", status: "In Progress", duration: "Day 5" },
            { title: "Exemption declaration approval", status: "Upcoming", duration: "Day 30" }
          ],
          processingTime: "3 - 5 Days"
        }
      } else if (fallbackLower.includes('baby') || fallbackLower.includes('born') || fallbackLower.includes('birth')) {
        isCard = true
        responseText = "Congratulations on the new baby! I have created the civic registration workflow map below."
        cardData = {
          eventTitle: "Birth Registration",
          congratsText: "Congratulations on your New Baby! 👶",
          services: ["Municipal Birth Certificate", "Bal Aadhaar (Under 5) Register", "Sukanya Samriddhi Saving account", "National Child Health Program"],
          checklist: [
            "Retrieve birth summary from hospital record",
            "File Birth Registration on municipal portal",
            "Obtain Bal Aadhaar fingerprint exempt card",
            "Initiate post office SSY saving scheme"
          ],
          timeline: [
            { title: "Hospital registry record verified", status: "Completed", duration: "Day 1" },
            { title: "Birth certificate issuance", status: "In Progress", duration: "Day 7" },
            { title: "Bal Aadhaar registration", status: "Upcoming", duration: "Day 15" },
            { title: "Saving account setup", status: "Upcoming", duration: "Day 20" }
          ],
          processingTime: "7 - 15 Days"
        }
      } else if (fallbackLower.includes('shift') || fallbackLower.includes('city') || fallbackLower.includes('move') || fallbackLower.includes('relocat')) {
        isCard = true
        responseText = "Relocating checklist generated! Track your address sync and connections transfer status."
        cardData = {
          eventTitle: "Address Relocation",
          congratsText: "Address Relocation Map 🚚",
          services: ["Aadhaar Address Update", "LPG Connection Migration", "Vahan Vehicle NOC", "Gas Connection address transfer"],
          checklist: [
            "Draft online lease agreement or collect utility proof",
            "Submit address change update request on Aadhaar portal",
            "Transfer gas connection through state distributor",
            "Request state-to-state NOC for Vahan vehicle register"
          ],
          timeline: [
            { title: "Lease/rent agreement validation", status: "Completed", duration: "Day 1" },
            { title: "Aadhaar address validation approval", status: "In Progress", duration: "Day 3" },
            { title: "LPG distributor connection transfer", status: "Upcoming", duration: "Day 7" },
            { title: "Vahan NOC registration request", status: "Upcoming", duration: "Day 15" }
          ],
          processingTime: "5 - 10 Days"
        }
      }

      setChatHistories(prev => ({
        ...prev,
        [activeChatId]: [
          ...updatedHistory,
          { 
            role: 'assistant', 
            text: responseText,
            isAiResponseCard: isCard,
            cardData: isCard ? cardData : undefined
          }
        ]
      }))
      setIsTyping(false)

      return
    }

    // Default landing page floating chat
    setChatHistory(prev => [...prev, userMessage])
    setPromptText('')

    // Auto open drawer if on landing page
    if (viewMode === 'landing') {
      setSimulatedChatOpen(true)
    }

    // Simulate AI response based on query keywords
    setTimeout(() => {
      let responseText = `I've analyzed your query regarding "${finalVal}". Under Indian administrative guidelines, this requires filing specific forms. Would you like me to pull up the draft forms from DigiLocker and map out your step-by-step procedure?`
      
      const lower = finalVal.toLowerCase()
      if (lower.includes('marry') || lower.includes('marriage')) {
        responseText = "Congratulations on your marriage! To update your records: 1) Apply for a Marriage Certificate under your state's Compulsory Marriage Registration Act. 2) Update your surname on your Aadhaar card using a self-declaration affidavit. 3) Sync your updated Aadhaar with PAN and Passport. I have loaded these 3 forms in your dashboard drafts. Shall we pre-fill them?"
      } else if (lower.includes('business') || lower.includes('startup') || lower.includes('company')) {
        responseText = "Exciting step! To launch your business: 1) Apply for MSME Udyam registration to avail corporate credits. 2) Register under GST on the GST common portal. 3) Apply for a local municipal Shop & Establishment License. I have generated a checklist of 4 mandatory documents (PAN, Aadhaar, Proof of Premises, Bank Statement) and linked the application steps."
      } else if (lower.includes('retire') || lower.includes('pension')) {
        responseText = "To register for your pension: 1) Submit EPFO Claim Form 10D for private sectors. 2) Generate a Jeevan Pramaan Digital Life Certificate using face/fingerprint authentication. 3) Apply for a central Senior Citizen Card. I can verify your EPF passbook sync status now."
      } else if (lower.includes('graduat') || lower.includes('college')) {
        responseText = "Congratulations on your graduation! Key civic updates include: 1) Registering on the National Career Service (NCS) portal. 2) Migrating student profiles on DigiLocker to sync academic degrees. 3) Applying for student loan concessions/repayments under state-sponsored schemes. Shall we verify your degree certificate on DigiLocker?"
      } else if (lower.includes('farmer') || lower.includes('farm') || lower.includes('land')) {
        responseText = "Welcome! For farmers, I recommend: 1) PM-Kisan Samman Nidhi registration for quarterly income support. 2) PM Fasal Bima Yojana (PMFBY) registration for crop insurance. 3) Enrolling for a Soil Health Card. I can search land registry record integrations for your state. Would you like to proceed?"
      }

      setChatHistory(prev => [
        ...prev,
        {
          role: 'assistant' as const,
          text: responseText
        }
      ])
    }, 1200)
  }

  // 8 Life Event Cards
  const lifeEvents: LifeEventData[] = [
    {
      id: 'graduation',
      title: 'Graduation',
      description: 'Sync your digital degrees from ABC/DigiLocker, apply for graduate apprenticeships, and register in employment exchanges.',
      icon: <GraduationCap className="w-6 h-6 text-indigo-500" />,
      popularProcedures: ['Academic Degree Sync', 'NCS Employment Exchange registration', 'NATS Apprenticeship Portal setup'],
      schemeCount: 12
    },
    {
      id: 'job',
      title: 'Starting a Job',
      description: 'Establish your EPFO profile, link Universal Account Numbers (UAN), update tax declarations, and register professional profiles.',
      icon: <Briefcase className="w-6 h-6 text-blue-500" />,
      popularProcedures: ['EPFO UAN Generation', 'Form 15G/15H Declarations', 'E-Shram Citizen Registration'],
      schemeCount: 8
    },
    {
      id: 'marriage',
      title: 'Marriage & Family',
      description: 'Update marital records, request official marriage registration, synchronize surnames, and list dependents on public directories.',
      icon: <Heart className="w-6 h-6 text-rose-500" />,
      popularProcedures: ['State Marriage Registration Certificate', 'Aadhaar Surname Correction', 'Joint Family Pension Nomination'],
      schemeCount: 14
    },
    {
      id: 'birth',
      title: 'New Baby',
      description: 'Apply for newborn birth certificates, register for Bal Aadhaar cards, and enroll in national immunizations and savings policies.',
      icon: <Baby className="w-6 h-6 text-teal-500" />,
      popularProcedures: ['Municipal Birth Certificate', 'Bal Aadhaar Card Registration', 'Sukanya Samriddhi Yojana (Girl Child)'],
      schemeCount: 18
    },
    {
      id: 'new_house',
      title: 'New House',
      description: 'Record properties, update address indices, transfer utility contracts, and check state property taxes and registration guides.',
      icon: <HomeIcon className="w-6 h-6 text-amber-500" />,
      popularProcedures: ['Registry Deed Indexing', 'Electricity/Gas Connection Transfer', 'Municipal Property Tax Sync'],
      schemeCount: 9
    },
    {
      id: 'retirement',
      title: 'Retirement',
      description: 'Claim provident funds, set up automatic pension disbursement, generate biometric life certificates, and claim travel benefits.',
      icon: <Award className="w-6 h-6 text-emerald-500" />,
      popularProcedures: ['EPFO Form 10D (Pension Claim)', 'Jeevan Pramaan Digital Certificate', 'Senior Citizen Savings Scheme (SCSS)'],
      schemeCount: 22
    },
    {
      id: 'business_launch',
      title: 'Business Launch',
      description: 'Form companies, register under GST, apply for MSME Udyam status, register trademark rights, and get municipal approvals.',
      icon: <Building className="w-6 h-6 text-violet-500" />,
      popularProcedures: ['MSME Udyam Registration', 'GSTIN Portal Enrollment', 'Shops & Establishment Act filing'],
      schemeCount: 31
    },
    {
      id: 'farmer',
      title: 'Farmer Support',
      description: 'Apply for crop safety schemes, access subsidised fertilisers, check soil cards, and integrate bank details for direct cash transfers.',
      icon: <Sprout className="w-6 h-6 text-emerald-600" />,
      popularProcedures: ['PM-Kisan Nidhi Direct Benefit Transfer', 'PM Fasal Bima Yojana (Crop Insurance)', 'Soil Health Card Sync'],
      schemeCount: 25
    }
  ]

  // Particles generator for background
  const [particles, setParticles] = useState<Array<{ id: number, x: number, y: number, size: number, delay: number, isTeal: boolean }>>([])
  useEffect(() => {
    const generated = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 90 + 5,
      y: Math.random() * 80 + 10,
      size: Math.random() * 12 + 6,
      delay: Math.random() * 8,
      isTeal: Math.random() > 0.5
    }))
    setParticles(generated)
  }, [])

  // 6 Features Section
  const features = [
    {
      title: 'Personalized Guidance',
      description: 'Customized civic roadmaps tailored exactly to your current life events. No generic government documentation lists.',
      icon: <Compass className="w-6 h-6 text-blue-500" />
    },
    {
      title: 'Government Schemes',
      description: 'Seamless integration with Jan Samarth and ServicePlus to discover central & state financial subsidies.',
      icon: <FileText className="w-6 h-6 text-teal-500" />
    },
    {
      title: 'AI Assistant',
      description: 'A conversational bot that answers legal bureaucracy questions, translates documents, and pre-fills forms.',
      icon: <Bot className="w-6 h-6 text-indigo-500" />
    },
    {
      title: 'Document Checklist',
      description: 'Interactive checklists mapping exactly what files are needed, what office issues them, and processing times.',
      icon: <CheckSquare className="w-6 h-6 text-purple-500" />
    },
    {
      title: 'Real-time Timeline',
      description: 'Track official application status, processing milestones, and expected dispatch dates for civic documents.',
      icon: <Clock className="w-6 h-6 text-amber-500" />
    },
    {
      title: 'Multilingual Support',
      description: 'Available in 12 major Indian languages (Hindi, Tamil, Bengali, Telugu, etc.) to ensure civic access for all citizens.',
      icon: <Globe className="w-6 h-6 text-emerald-500" />
    }
  ]

  // Render Dashboard View Mode
  if (viewMode === 'dashboard') {
    return (
      <div className={`min-h-screen flex ${isDark ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} font-sans antialiased transition-colors duration-200`}>
        
        {/* Left Sidebar (Notion + Linear Style) */}
        <aside className={`shrink-0 border-r border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900/90 backdrop-blur-md transition-all duration-300 flex flex-col justify-between ${
          sidebarCollapsed ? 'w-18' : 'w-64'
        }`}>
          <div>
            {/* Sidebar Header */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-850">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-550 flex items-center justify-center text-white shrink-0 font-poppins font-bold text-sm shadow-sm">J</div>
                {!sidebarCollapsed && (
                  <span className="font-poppins font-bold text-sm tracking-tight text-gradient-primary">JeevanAI</span>
                )}
              </div>
              <button 
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Sidebar Navigation Nodes */}
            <nav className="p-3 space-y-1.5 font-poppins text-xs font-semibold">
              <button
                onClick={() => setSidebarTab('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'dashboard'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Dashboard</span>}
              </button>

              <button
                onClick={() => setSidebarTab('chat')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'chat'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <MessageSquare className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>AI Assistant</span>}
              </button>

              <button
                onClick={() => setSidebarTab('events')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'events'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Heart className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Life Events</span>}
              </button>

              <button
                onClick={() => setSidebarTab('timeline')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'timeline'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Calendar className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Timeline</span>}
              </button>

              <button
                onClick={() => setSidebarTab('documents')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'documents'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <FileText className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Documents</span>}
              </button>

              <button
                onClick={() => setSidebarTab('schemes')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'schemes'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Award className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Schemes</span>}
              </button>

              <button
                onClick={() => setSidebarTab('settings')}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                  sidebarTab === 'settings'
                    ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <Settings className="w-4.5 h-4.5 shrink-0" />
                {!sidebarCollapsed && <span>Settings</span>}
              </button>
            </nav>
          </div>

          {/* User Profile Summary (DigiLocker Linked) */}
          <div className="p-3 border-t border-slate-100 dark:border-slate-850 space-y-3 font-poppins">
            {!sidebarCollapsed && (
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-850 flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-bold font-poppins select-none">
                  SS
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-[10px] text-slate-800 dark:text-slate-200 truncate">Shauryapratap Singh</h5>
                  <p className="text-[8px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                    <ShieldCheck className="w-2.5 h-2.5" />
                    <span>Aadhaar Sync</span>
                  </p>
                </div>
              </div>
            )}
            
            <button
              onClick={() => setViewMode('landing')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all font-semibold text-xs cursor-pointer`}
            >
              <LogOut className="w-4.5 h-4.5 shrink-0" />
              {!sidebarCollapsed && <span>Exit Dashboard</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0">
          
          {/* Top Dashboard Header */}
          <header className="h-16 border-b border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900/50 backdrop-blur-md px-6 flex items-center justify-between z-10 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-poppins font-extrabold text-sm text-slate-400 dark:text-slate-500 uppercase tracking-wider">Citizen Portal</span>
              <span className="text-slate-350 dark:text-slate-650">/</span>
              <span className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-100 capitalize">{sidebarTab}</span>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Theme toggle in dashboard header */}
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg text-slate-450 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isDark ? <Sun className="w-4.5 h-4.5 text-yellow-500" /> : <Moon className="w-4.5 h-4.5 text-blue-600" />}
              </button>

              <div className="h-4.5 w-px bg-slate-200 dark:bg-slate-800"></div>

              <div className="flex items-center gap-2.5">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 font-poppins">Local Env</span>
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              </div>
            </div>
          </header>

          {/* Inner Views Scroll Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-slate-50/50 dark:bg-slate-950/20">
            
            {/* Panel 1: Main Dashboard Overview */}
            {sidebarTab === 'dashboard' && (
              <div className="space-y-8">
                
                {/* Top welcome & Progress Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Welcome Card (Notion/Apple style) */}
                  <div className="lg:col-span-8 rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-blue-500/5 to-teal-500/5 rounded-bl-full pointer-events-none"></div>
                    <div className="space-y-3.5 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10.5px] font-bold font-poppins border border-blue-200/40 dark:border-blue-900/20">
                        <span>👋 Welcome Back, Citizen</span>
                      </div>
                      <h2 className="text-2.5xl sm:text-3xl font-poppins font-extrabold tracking-tight">Good morning, Shauryapratap.</h2>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                        Let's finish your **Business Launch** requirements. We are waiting on a local Rent Agreement proof to auto-file your GST registration.
                      </p>
                    </div>
                  </div>

                  {/* Progress Card (Linear style) */}
                  <div className="lg:col-span-4 rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-poppins font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Event</span>
                      <h4 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-100 mt-1">🏢 MSME Business Launch</h4>
                      <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-0.5">State: Karnataka (MeitY Sandbox)</p>
                    </div>
                    <div className="space-y-2 mt-6">
                      <div className="flex justify-between items-center text-xs font-poppins font-bold">
                        <span className="text-slate-550 dark:text-slate-400">Total Completion</span>
                        <span className="text-teal-600 dark:text-teal-400">60%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden border border-slate-200/20">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-teal-500" style={{ width: '60%' }}></div>
                      </div>
                      <p className="text-[9.5px] text-slate-400 text-right">3 of 5 procedures completed</p>
                    </div>
                  </div>

                </div>

                {/* Dashboard Widgets Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  
                  {/* Left Column widgets (Tasks & Journey) */}
                  <div className="lg:col-span-8 space-y-8">
                    
                    {/* Upcoming Tasks (Notion Checklist style) */}
                    <div className="rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="font-poppins font-bold text-sm">Upcoming Tasks Checklist</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-850 text-slate-500 font-poppins">Active Checklist</span>
                      </div>
                      <div className="space-y-3.5">
                        {tasks.map((task) => (
                          <div 
                            key={task.id} 
                            onClick={() => toggleTask(task.id)}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50/50 dark:hover:bg-slate-950/20 cursor-pointer transition-colors"
                          >
                            <button className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                              {task.checked ? <CheckCircle2 className="w-4.5 h-4.5" /> : <Circle className="w-4.5 h-4.5" />}
                            </button>
                            <div className="flex-1 flex justify-between items-start gap-4">
                              <span className={`text-xs font-sans font-medium leading-tight ${task.checked ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-150'}`}>
                                {task.text}
                              </span>
                              <div className="flex gap-2 shrink-0">
                                <span className={`text-[9.5px] px-2 py-0.5 rounded-md font-poppins font-bold ${
                                  task.priority === 'High' 
                                    ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-650' 
                                    : task.priority === 'Medium' 
                                      ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-650' 
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-550'
                                }`}>
                                  {task.priority}
                                </span>
                                <span className="text-[9.5px] font-poppins text-slate-400 font-bold">{task.due}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Life Journey Timeline (Linear Chronological style) */}
                    <div className="rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm">
                      <h3 className="font-poppins font-bold text-sm mb-6">Life Journey Milestones (Linear Map)</h3>
                      
                      <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 space-y-8 ml-3">
                        {/* Timeline Step 1 */}
                        <div className="relative">
                          <div className="absolute -left-[33px] top-0.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900">
                            ✓
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-poppins font-extrabold text-xs text-slate-800 dark:text-white">Company Name Approval</h4>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-900/30">Verified</span>
                            </div>
                            <p className="text-[11px] text-slate-450 dark:text-slate-500 mt-0.5">Approved under SPICe+ Part A by Ministry of Corporate Affairs.</p>
                          </div>
                        </div>

                        {/* Timeline Step 2 */}
                        <div className="relative">
                          <div className="absolute -left-[33px] top-0.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900">
                            ✓
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-poppins font-extrabold text-xs text-slate-800 dark:text-white">MSME Udyam Filing</h4>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-100 dark:border-emerald-900/30">Verified</span>
                            </div>
                            <p className="text-[11px] text-slate-450 dark:text-slate-500 mt-0.5">Registration certificate synced with Udyam database on 2026-07-01.</p>
                          </div>
                        </div>

                        {/* Timeline Step 3 */}
                        <div className="relative">
                          <div className="absolute -left-[33px] top-0.5 w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900">
                            <Clock className="w-2.5 h-2.5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-poppins font-extrabold text-xs text-slate-800 dark:text-white">GSTIN Registration</h4>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-650 dark:text-amber-400 font-bold border border-amber-100 dark:border-amber-900/30">In Progress</span>
                            </div>
                            <p className="text-[11px] text-slate-450 dark:text-slate-500 mt-0.5">Awaiting local proof of address validation. Auto-submit pipeline ready.</p>
                          </div>
                        </div>

                        {/* Timeline Step 4 */}
                        <div className="relative">
                          <div className="absolute -left-[33px] top-0.5 w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center ring-4 ring-white dark:ring-slate-900">
                            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                          </div>
                          <div>
                            <h4 className="font-poppins font-extrabold text-xs text-slate-400 dark:text-slate-500">Corporate Bank Account Setup</h4>
                            <p className="text-[11px] text-slate-400 dark:text-slate-600 mt-0.5">Will unlock once GSTIN is successfully provisioned.</p>
                          </div>
                        </div>
                      </div>

                    </div>

                  </div>

                  {/* Right Column widgets (Actions, Schemes, Past chats) */}
                  <div className="lg:col-span-4 space-y-8">
                    
                    {/* Quick Actions (Apple Grid style) */}
                    <div className="rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm">
                      <h3 className="font-poppins font-bold text-sm mb-4.5">Quick Actions</h3>
                      <div className="grid grid-cols-2 gap-3.5">
                        <button 
                          onClick={() => setSidebarTab('documents')}
                          className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-blue-500/30 hover:bg-blue-50/10 transition-all cursor-pointer text-center space-y-1.5"
                        >
                          <Upload className="w-5.5 h-5.5 mx-auto text-blue-500" />
                          <p className="text-[10px] font-poppins font-bold text-slate-700 dark:text-slate-350">Add Document</p>
                        </button>
                        <button 
                          onClick={() => alert('Simulating DigiLocker full account sync...')}
                          className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-teal-500/30 hover:bg-teal-50/10 transition-all cursor-pointer text-center space-y-1.5"
                        >
                          <RefreshCw className="w-5.5 h-5.5 mx-auto text-teal-500" />
                          <p className="text-[10px] font-poppins font-bold text-slate-700 dark:text-slate-350">Sync Locker</p>
                        </button>
                        <button 
                          onClick={() => setSidebarTab('chat')}
                          className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-indigo-500/30 hover:bg-indigo-50/10 transition-all cursor-pointer text-center space-y-1.5"
                        >
                          <Bot className="w-5.5 h-5.5 mx-auto text-indigo-500" />
                          <p className="text-[10px] font-poppins font-bold text-slate-700 dark:text-slate-350">AI Consultation</p>
                        </button>
                        <button 
                          onClick={() => setSidebarTab('schemes')}
                          className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-amber-500/30 hover:bg-amber-50/10 transition-all cursor-pointer text-center space-y-1.5"
                        >
                          <Award className="w-5.5 h-5.5 mx-auto text-amber-500" />
                          <p className="text-[10px] font-poppins font-bold text-slate-700 dark:text-slate-350">Find Schemes</p>
                        </button>
                      </div>
                    </div>

                    {/* Recommended Schemes (Linear cards style) */}
                    <div className="rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm">
                      <div className="flex justify-between items-center mb-4.5">
                        <h3 className="font-poppins font-bold text-sm">Matches & Schemes</h3>
                        <button onClick={() => setSidebarTab('schemes')} className="text-[10.5px] font-poppins text-blue-500 font-bold hover:underline">View All</button>
                      </div>

                      <div className="space-y-4">
                        {schemes.slice(0, 2).map((sch) => (
                          <div key={sch.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-poppins font-bold text-xs text-slate-800 dark:text-slate-200 leading-snug">{sch.name}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-poppins font-bold">{sch.match}% Match</span>
                            </div>
                            <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{sch.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recent AI Conversation Snippet */}
                    <div className="rounded-2.5xl border border-slate-200/50 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 shadow-sm">
                      <h3 className="font-poppins font-bold text-sm mb-4">Recent AI Interaction</h3>
                      
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/20 text-xs font-sans text-slate-650 dark:text-slate-400 leading-relaxed italic">
                        "{chatHistory[chatHistory.length - 1].text.substring(0, 100)}..."
                      </div>
                      
                      <button 
                        onClick={() => setSidebarTab('chat')}
                        className="w-full mt-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-poppins font-bold text-xs shadow-sm transition-all"
                      >
                        Resume Consultation
                      </button>
                    </div>

                  </div>

                </div>
              </div>
            )}

                {/* Panel 2: Full Screen AI Assistant (3-Column Workspace) */}
            {sidebarTab === 'chat' && (
              <div className="h-[calc(100vh-10rem)] rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex overflow-hidden">
                
                {/* Column 1: Left Chat Sidebar (Conversation History) */}
                <div className="w-64 border-r border-slate-100 dark:border-slate-850 flex flex-col justify-between bg-slate-50/40 dark:bg-slate-950/15 shrink-0 hidden md:flex font-poppins">
                  <div>
                    {/* Header */}
                    <div className="p-4 border-b border-slate-100 dark:border-slate-850 flex items-center justify-between">
                      <span className="font-poppins font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">Histories</span>
                      <button 
                        onClick={() => {
                          setActiveChatId('new')
                          setActiveCategory('new')
                          setChatHistories(prev => ({ ...prev, new: [] }))
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-555 hover:text-blue-600 flex items-center gap-1 font-bold text-[10px] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Chat</span>
                      </button>
                    </div>

                    {/* Chat Sessions list */}
                    <div className="p-3.5 space-y-1.5 text-xs font-semibold">
                      {chatSessions.map((session) => (
                        <button
                          key={session.id}
                          onClick={() => {
                            setActiveChatId(session.id)
                            setActiveCategory(session.id)
                            // If chat history is somehow empty, initialize it
                            if (!chatHistories[session.id]) {
                              setChatHistories(prev => ({ ...prev, [session.id]: [] }))
                            }
                          }}
                          className={`w-full text-left px-3.5 py-3 rounded-xl transition-all flex items-center gap-2 truncate cursor-pointer ${
                            activeChatId === session.id
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 border-l-2 border-blue-500'
                              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850/40'
                          }`}
                        >
                          <span className="truncate flex-1">{session.title}</span>
                          {activeChatId === session.id && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-550"></span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Profile info synced from Aadhaar */}
                  <div className="p-4 border-t border-slate-100 dark:border-slate-855 text-[9.5px] text-slate-450 font-bold flex justify-between items-center">
                    <span>Token: NeGD Sandbox</span>
                    <span className="text-emerald-550 font-bold">Secure ✓</span>
                  </div>
                </div>

                {/* Column 2: Center Chat Core (Notion + ChatGPT style) */}
                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900 relative">
                  
                  {/* Active Header */}
                  <div className="h-14 border-b border-slate-100 dark:border-slate-850 px-4.5 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 truncate">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></div>
                      <span className="font-poppins font-extrabold text-[10px] text-slate-400 uppercase tracking-wider truncate">
                        {activeChatId === 'new' ? 'Fresh consultation' : chatSessions.find(s => s.id === activeChatId)?.title || 'Civic AI Agent'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <span className="text-[9px] px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-bold border border-blue-100 dark:border-blue-900/10">DigiLocker Sync</span>
                    </div>
                  </div>

                  {/* Simulated Voice Recording Indicator Backdrop */}
                  <AnimatePresence>
                    {isRecording && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center space-y-6"
                      >
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 relative">
                          <motion.div 
                            animate={{ scale: [1, 1.4, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute inset-0 rounded-full bg-red-500/20 mic-active-pulse"
                          />
                          <Mic className="w-8 h-8 text-red-500" />
                        </div>
                        <div className="text-center space-y-2">
                          <h4 className="font-poppins font-extrabold text-sm text-white">Listening...</h4>
                          <p className="text-xs text-slate-400 max-w-xs font-sans">Simulating speech recognition: "I got married." or "I shifted to a new city."</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/20 dark:bg-slate-950/5">
                    
                    {/* Empty State / Suggested Prompts */}
                    {(!chatHistories[activeChatId] || chatHistories[activeChatId].length === 0) ? (
                      <div className="max-w-xl mx-auto h-full flex flex-col justify-center space-y-8 py-8">
                        <div className="text-center space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white mx-auto shadow-sm">
                            <Bot className="w-6 h-6 animate-pulse" />
                          </div>
                          <h3 className="font-poppins font-extrabold text-base text-slate-850 dark:text-white">Start your Civic Documentation Route</h3>
                          <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed font-sans max-w-sm mx-auto">
                            Explain your current life change to JeevanAI. We will auto-extract registry details, index documents, and list scheme benefits.
                          </p>
                        </div>

                        {/* Suggested Prompts Cards Grid */}
                        <div className="space-y-2.5">
                          <p className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400 text-center">Suggested prompt examples:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <button 
                              onClick={() => handleSendPrompt("I got married.")}
                              className="p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-900 hover:bg-teal-50/10 dark:hover:bg-teal-950/10 transition-all text-left space-y-1 group cursor-pointer"
                            >
                              <span className="text-base select-none">💍</span>
                              <h4 className="font-poppins font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-500">"I got married."</h4>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-500 leading-normal">Register certificates, sync spouses, and address directories.</p>
                            </button>

                            <button 
                              onClick={() => handleSendPrompt("I got my first job.")}
                              className="p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-900 hover:bg-teal-50/10 dark:hover:bg-teal-950/10 transition-all text-left space-y-1 group cursor-pointer"
                            >
                              <span className="text-base select-none">💼</span>
                              <h4 className="font-poppins font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-500">"I got my first job."</h4>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-500 leading-normal">EPFO creation, UAN syncs, and professional filings.</p>
                            </button>

                            <button 
                              onClick={() => handleSendPrompt("My baby was born.")}
                              className="p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-900 hover:bg-teal-50/10 dark:hover:bg-teal-950/10 transition-all text-left space-y-1 group cursor-pointer"
                            >
                              <span className="text-base select-none">👶</span>
                              <h4 className="font-poppins font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-500">"My baby was born."</h4>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-500 leading-normal">Register municipal births, Bal Aadhaar, and central schemes.</p>
                            </button>

                            <button 
                              onClick={() => handleSendPrompt("I shifted to a new city.")}
                              className="p-4.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 dark:hover:border-teal-900 hover:bg-teal-50/10 dark:hover:bg-teal-950/10 transition-all text-left space-y-1 group cursor-pointer"
                            >
                              <span className="text-base select-none">🚚</span>
                              <h4 className="font-poppins font-bold text-xs text-slate-800 dark:text-white group-hover:text-blue-500">"I shifted to a new city."</h4>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-500 leading-normal">Migrate gas connections, address registries, and vehicles.</p>
                            </button>
                          </div>
                        </div>

                      </div>
                    ) : (
                      /* Render actual history messages */
                      <div className="space-y-6 max-w-3xl mx-auto">
                        {(chatHistories[activeChatId] || []).map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className="flex gap-3 max-w-[85%] items-start w-full">
                              {msg.role === 'assistant' && (
                                <div className="w-8 h-8 rounded-xl bg-slate-105 dark:bg-slate-950 flex items-center justify-center shrink-0 border border-slate-250/20 shadow-sm">
                                  <Bot className="w-4.5 h-4.5 text-blue-500 animate-pulse" />
                                </div>
                              )}
                              
                              <div className="space-y-3 flex-1">
                                <div className={`rounded-2.5xl px-4.5 py-3.5 text-xs sm:text-sm font-sans shadow-sm leading-relaxed w-fit ${
                                  msg.role === 'user'
                                    ? 'bg-blue-600 text-white rounded-br-none ml-auto'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 text-slate-850 dark:text-slate-100 rounded-bl-none'
                                }`}>
                                  <p className="whitespace-pre-line">{msg.text}</p>
                                </div>

                                {msg.isAiResponseCard && msg.cardData && (
                                  <div className="p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 backdrop-blur-md space-y-5 text-xs sm:text-sm font-sans shadow-sm relative overflow-hidden max-w-xl">
                                    
                                    {/* Ambient Glow */}
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/10 to-teal-500/10 rounded-bl-full pointer-events-none" />

                                    {/* Header & Congratulations */}
                                    <div className="space-y-1">
                                      <h4 className="font-poppins font-extrabold text-[10px] text-blue-550 dark:text-blue-450 uppercase tracking-widest">
                                        {msg.cardData.eventTitle || 'Platform Sync Response'}
                                      </h4>
                                      <p className="text-base font-poppins font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                                        {msg.cardData.congratsText || 'Congratulations 🎉'}
                                      </p>
                                    </div>

                                    {/* Government Services Required */}
                                    <div className="space-y-2">
                                      <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400">
                                        Government Services Required
                                      </span>
                                      <div className="flex flex-wrap gap-2">
                                        {msg.cardData.services?.map((srv, sIndex) => (
                                          <span 
                                            key={sIndex} 
                                            className="px-3 py-1 rounded-xl bg-white dark:bg-slate-805 border border-slate-200/55 dark:border-slate-750 text-[10.5px] font-poppins font-bold text-slate-700 dark:text-slate-300 shadow-2xs flex items-center gap-1.5 hover:border-blue-500/30 transition-all cursor-default"
                                          >
                                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                            {srv}
                                          </span>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Task Checklist */}
                                    <div className="space-y-2">
                                      <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400">
                                        Step Checklist
                                      </span>
                                      <div className="space-y-2">
                                        {msg.cardData.checklist?.map((item, cIndex) => (
                                          <div key={cIndex} className="flex items-start gap-2.5 bg-white/40 dark:bg-slate-955/20 p-2.5 rounded-xl border border-slate-105 dark:border-slate-850/50 shadow-3xs">
                                            <input type="checkbox" defaultChecked={cIndex === 0} className="w-3.5 h-3.5 mt-0.5 rounded border-slate-350 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                                            <span className="text-[11px] text-slate-655 dark:text-slate-300 leading-snug font-sans">{item}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Timeline trace */}
                                    <div className="space-y-2">
                                      <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400">
                                        Civic Milestones Timeline
                                      </span>
                                      <div className="space-y-3 relative pl-4 border-l border-slate-200 dark:border-slate-800 ml-2 mt-1">
                                        {msg.cardData.timeline?.map((step, tIndex) => {
                                          const isDone = step.status === 'Completed';
                                          const isAct = step.status === 'In Progress';
                                          return (
                                            <div key={tIndex} className="relative">
                                              {/* timeline point indicator */}
                                              <div className={`absolute -left-[23px] top-0.5 w-3 h-3 rounded-full border-2 ring-4 ring-slate-50 dark:ring-slate-900 ${
                                                isDone 
                                                  ? 'bg-emerald-500 border-emerald-500' 
                                                  : isAct 
                                                    ? 'bg-blue-500 border-blue-500' 
                                                    : 'bg-slate-300 border-slate-300 dark:bg-slate-700 dark:border-slate-700'
                                              }`} />
                                              <div className="flex justify-between items-start gap-4">
                                                <div>
                                                  <h5 className="font-poppins font-extrabold text-[11px] text-slate-800 dark:text-slate-200">{step.title}</h5>
                                                  <span className="text-[9px] text-slate-400">{step.duration || 'Scheduled'}</span>
                                                </div>
                                                <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-poppins font-bold ${
                                                  isDone 
                                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' 
                                                    : isAct 
                                                      ? 'bg-blue-550/10 text-blue-600 dark:text-blue-300' 
                                                      : 'bg-slate-105 dark:bg-slate-800 text-slate-450'
                                                }`}>
                                                  {step.status}
                                                </span>
                                              </div>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    {/* Government Schemes (Gemini enhanced) */}
                                    {msg.cardData.governmentSchemes && msg.cardData.governmentSchemes.length > 0 && (
                                      <div className="space-y-2">
                                        <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                          <Award className="w-3.5 h-3.5 text-teal-500" />
                                          Eligible Government Schemes
                                        </span>
                                        <div className="space-y-2">
                                          {msg.cardData.governmentSchemes.map((scheme, sIdx) => (
                                            <div key={sIdx} className="p-3 rounded-xl border border-slate-105 dark:border-slate-850/50 bg-white/40 dark:bg-slate-955/20 shadow-3xs flex items-start gap-2">
                                              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                                              <span className="text-[11px] text-slate-655 dark:text-slate-300 leading-snug font-sans">{scheme}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Required Documents (Gemini enhanced) */}
                                    {msg.cardData.requiredDocuments && msg.cardData.requiredDocuments.length > 0 && (
                                      <div className="space-y-2">
                                        <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                          <FileText className="w-3.5 h-3.5 text-indigo-500" />
                                          Required Documents
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                          {msg.cardData.requiredDocuments.map((doc, dIdx) => (
                                            <span 
                                              key={dIdx}
                                              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-805 border border-slate-200/55 dark:border-slate-750 text-[10.5px] font-poppins font-bold text-slate-700 dark:text-slate-300 shadow-2xs flex items-center gap-1.5 cursor-default"
                                            >
                                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                              {doc}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Helpful Tips (Gemini enhanced) */}
                                    {msg.cardData.helpfulTips && msg.cardData.helpfulTips.length > 0 && (
                                      <div className="space-y-2">
                                        <span className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                          AI Tips & Recommendations
                                        </span>
                                        <div className="rounded-2xl bg-gradient-to-tr from-amber-500/5 to-teal-500/5 border border-amber-100/20 dark:border-amber-950/30 p-4 space-y-2">
                                          {msg.cardData.helpfulTips.map((tip, tipIdx) => (
                                            <div key={tipIdx} className="flex gap-2 text-[11px] font-sans text-slate-655 dark:text-slate-350 leading-relaxed">
                                              <span className="text-amber-500 shrink-0">💡</span>
                                              <p>{tip}</p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Footer Info & PDF download button */}
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/80">
                                      <div className="flex items-center gap-3 flex-wrap">
                                        <div className="flex items-center gap-1.5 text-[10px] font-poppins font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-full border border-amber-500/10">
                                          <Clock className="w-3.5 h-3.5" />
                                          <span>Est. Process Time: {msg.cardData.processingTime || 'N/A'}</span>
                                        </div>
                                        {msg.isGeminiResponse && (
                                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-poppins font-bold border border-blue-500/10 flex items-center gap-1">
                                            <Sparkles className="w-3 h-3" />
                                            Powered by Gemini AI
                                          </span>
                                        )}
                                      </div>

                                      <button 
                                        onClick={() => {
                                          // Simulate PDF Download
                                          alert("Downloading full JeevanAI Citizen Guide PDF dossier...");
                                        }}
                                        className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-poppins font-extrabold text-xs shadow-xs hover:shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0 border border-transparent dark:border-slate-200/10"
                                      >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>Download PDF Checklist</span>
                                      </button>
                                    </div>

                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Typing Animation Loader */}
                        {isTyping && (
                          <div className="flex justify-start">
                            <div className="flex gap-3 max-w-[85%] items-start">
                              <div className="w-8 h-8 rounded-xl bg-slate-105 dark:bg-slate-955 flex items-center justify-center shrink-0 border border-slate-250/20 shadow-sm">
                                <Bot className="w-4.5 h-4.5 text-blue-550" />
                              </div>
                              <div className="rounded-2.5xl px-4.5 py-3.5 bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 flex items-center gap-1.5 text-xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot"></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot"></span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input Form at Bottom */}
                  <div className="p-4 border-t border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 shrink-0">
                    <div className="relative flex items-center max-w-3xl mx-auto">
                      
                      {/* Voice capture button */}
                      <button 
                        onClick={startSimulatedVoiceInput}
                        className="p-3 text-slate-400 hover:text-red-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 shrink-0 transition-colors mr-2 cursor-pointer"
                        title="Simulate Voice Input"
                      >
                        <Mic className="w-5 h-5" />
                      </button>

                      <input
                        type="text"
                        placeholder="Type details or ask JeevanAI (e.g. 'I got married')..."
                        value={promptText}
                        onChange={(e) => setPromptText(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-850 text-xs sm:text-sm rounded-2xl pl-4 pr-16 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendPrompt()
                        }}
                      />
                      <button 
                        onClick={() => handleSendPrompt()}
                        className="absolute right-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-poppins font-bold text-xs shadow-sm transition-all"
                      >
                        Send
                      </button>
                    </div>
                  </div>

                </div>

                {/* Column 3: Right Column (AI Suggestions and Mapped documents) */}
                <div className="w-80 border-l border-slate-100 dark:border-slate-850 p-5.5 flex flex-col gap-6 bg-slate-50/40 dark:bg-slate-955/15 overflow-y-auto shrink-0 hidden lg:flex">
                  
                  {/* Dynamic suggestions mapping logic */}
                  {(() => {
                    const activeCat = activeCategory === 'new' ? 'new' : activeCategory;
                    const suggestionData = SUGGESTIONS_MAP[activeCat] || SUGGESTIONS_MAP['new'];
                    return (
                      <>
                        {/* Box 1: Required checklists */}
                        <div className="space-y-3.5">
                          <div className="flex items-center gap-2">
                            <CheckSquare className="w-4.5 h-4.5 text-blue-500" />
                            <span className="font-poppins font-extrabold text-[10px] text-slate-450 uppercase tracking-wider">Required Checklists</span>
                          </div>
                          <div className="space-y-2">
                            {suggestionData.documents.map((doc, dIdx) => (
                              <div 
                                key={dIdx} 
                                onClick={() => {
                                  const nameClean = doc.split(' ')[0]
                                  alert(`Starting pre-fill routine for ${nameClean} on ServicePlus portal simulation.`)
                                }}
                                className="p-3 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 hover:border-blue-500/20 rounded-xl flex items-center justify-between text-xs font-sans font-medium text-slate-700 dark:text-slate-250 cursor-pointer shadow-sm"
                              >
                                <span className="truncate flex-1">{doc}</span>
                                <ChevronRight className="w-3.5 h-3.5 text-slate-350" />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Box 2: Central/State Scheme Matchups */}
                        <div className="space-y-3.5">
                          <div className="flex items-center gap-2">
                            <Award className="w-4.5 h-4.5 text-teal-500" />
                            <span className="font-poppins font-extrabold text-[10px] text-slate-450 uppercase tracking-wider">Eligible Schemes</span>
                          </div>
                          <div className="space-y-3">
                            {suggestionData.schemes.map((sch, sIdx) => (
                              <div key={sIdx} className="p-3 bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-850 rounded-xl space-y-1">
                                <h5 className="font-poppins font-extrabold text-[11px] text-slate-800 dark:text-slate-100 leading-snug">{sch}</h5>
                                <div className="flex items-center justify-between mt-2.5">
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 font-poppins font-bold">90% match</span>
                                  <span className="text-[9px] text-slate-400">Apply sync</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Box 3: Actionable Trigger */}
                        <div className="mt-auto pt-4 border-t border-slate-200/60 dark:border-slate-800/80">
                          <button 
                            onClick={() => alert(`Initiating full DigiLocker mapping: ${suggestionData.action}`)}
                            className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-poppins font-bold text-xs rounded-xl shadow-sm transition-all"
                          >
                            {suggestionData.action}
                          </button>
                        </div>
                      </>
                    );
                  })()}

                </div>
              </div>
            )}

            {/* Panel 3: Life Events Grid Directory */}
            {sidebarTab === 'events' && (
              <div className="space-y-6">
                {!activeEventDetailsId ? (
                  <>
                    <div>
                      <h2 className="text-2xl font-poppins font-extrabold">Life Events Checklist Catalog</h2>
                      <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Select any event below to view active checklists, timelines, and recommended state procedures.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {lifeEvents.map((event) => {
                        return (
                          <motion.div 
                            key={event.id}
                            whileHover={{ y: -6, scale: 1.02 }}
                            onClick={() => {
                              setActiveEventDetailsId(event.id)
                            }}
                            className="p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer shadow-sm hover:shadow-md hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all flex flex-col justify-between h-56 relative group overflow-hidden"
                          >
                            {/* Accent glow on hover */}
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/10 to-teal-500/10 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                            <div>
                              <div className="flex justify-between items-center mb-4.5">
                                <div className="w-11 h-11 rounded-2xl bg-blue-550/10 flex items-center justify-center border border-blue-100/40 dark:border-blue-900/30">
                                  {event.icon}
                                </div>
                                <span className="text-[9.5px] font-poppins font-extrabold bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 px-2.5 py-1 rounded-lg border border-blue-100/20">{event.schemeCount} Schemes</span>
                              </div>
                              <h4 className="font-poppins font-extrabold text-sm text-slate-800 dark:text-white group-hover:text-blue-555 transition-colors">{event.title}</h4>
                              <p className="text-[10.5px] text-slate-450 dark:text-slate-500 mt-2 leading-relaxed line-clamp-3 font-sans">{event.description}</p>
                            </div>

                            <div className="mt-4 flex items-center gap-1 text-[10.5px] font-poppins font-bold text-blue-550 group-hover:text-blue-600">
                              <span>Configure route</span>
                              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  /* Render beautiful Details Page */
                  (() => {
                    const eventObj = lifeEvents.find(e => e.id === activeEventDetailsId);
                    // Match mapping keys
                    let mappedId = activeEventDetailsId;
                    if (activeEventDetailsId === 'new_house') mappedId = 'new_house';
                    if (activeEventDetailsId === 'business_launch') mappedId = 'business_launch';
                    
                    const detailsObj = LIFE_EVENTS_DETAILS[mappedId] || LIFE_EVENTS_DETAILS['marriage'];
                    if (!eventObj) return null;
                    return (
                      <div className="space-y-6">
                        
                        {/* Back-navigation & Header Bar */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                          <button 
                            onClick={() => setActiveEventDetailsId(null)}
                            className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 font-poppins font-bold text-xs cursor-pointer w-fit"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Life Events</span>
                          </button>

                          <div className="flex items-center gap-3">
                            <span className="text-[10.5px] font-poppins font-extrabold bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border border-amber-100/30 px-3 py-1 rounded-full flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Est. Time: {detailsObj.estTime}</span>
                            </span>
                          </div>
                        </div>

                        {/* Title Module */}
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2.5xl bg-blue-50/50 dark:bg-blue-950/60 border border-blue-100/40 dark:border-blue-900/30 flex items-center justify-center shadow-xs">
                            {eventObj.icon}
                          </div>
                          <div>
                            <h2 className="text-xl sm:text-2xl font-poppins font-extrabold text-slate-800 dark:text-white">{eventObj.title} Workflow Checklist</h2>
                            <p className="text-xs text-slate-450 dark:text-slate-550 mt-0.5 font-poppins">National-registry guidelines and citizen synchronizations for this life transition.</p>
                          </div>
                        </div>

                        {/* AI Summary Banner (Apple style card with background gradient) */}
                        <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-gradient-to-tr from-blue-500/5 via-transparent to-teal-500/5 p-6 space-y-3 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-blue-600/10 to-teal-500/10 rounded-bl-full pointer-events-none" />
                          <div className="flex items-center gap-2">
                            <Bot className="w-5 h-5 text-blue-550 animate-pulse" />
                            <span className="font-poppins font-extrabold text-[10px] text-blue-600 dark:text-blue-300 uppercase tracking-wider">AI Registry Summary</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-350 leading-relaxed font-sans max-w-4xl">
                            {detailsObj.aiSummary}
                          </p>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                          
                          {/* Left Column: Checklist & Timeline */}
                          <div className="lg:col-span-7 space-y-6">
                            
                            {/* Checklist module */}
                            <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                              <h3 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
                                <CheckSquare className="w-4.5 h-4.5 text-blue-500" />
                                <span>Task Checklists</span>
                              </h3>
                              <div className="space-y-3">
                                {detailsObj.checklist.map((item, index) => (
                                  <div 
                                    key={index}
                                    className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-200 dark:hover:border-slate-800 transition-colors flex items-start gap-3 text-xs"
                                  >
                                    <input 
                                      type="checkbox" 
                                      defaultChecked={index === 0}
                                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-0.5" 
                                    />
                                    <span className="text-slate-655 dark:text-slate-300 leading-normal font-sans">{item}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Timeline module */}
                            <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                              <h3 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
                                <Clock className="w-4.5 h-4.5 text-amber-500" />
                                <span>Workflow Timeline & Milestones</span>
                              </h3>
                              <div className="space-y-6 relative pl-6 border-l border-slate-200 dark:border-slate-800 ml-3">
                                {detailsObj.timeline.map((step, sIdx) => {
                                  const isComp = step.status === 'Completed';
                                  const isInPr = step.status === 'In Progress';
                                  return (
                                    <div key={sIdx} className="relative">
                                      {/* Timeline circle badge */}
                                      <div className={`absolute -left-[33px] top-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ring-4 ring-white dark:ring-slate-900 text-white ${
                                        isComp ? 'bg-emerald-500' : isInPr ? 'bg-blue-500' : 'bg-slate-300 dark:bg-slate-700'
                                      }`}>
                                        {isComp ? '✓' : ''}
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-2.5">
                                          <h4 className="font-poppins font-extrabold text-xs text-slate-800 dark:text-slate-200">{step.title}</h4>
                                          <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-poppins font-bold ${
                                            isComp ? 'bg-emerald-50/55 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' : 
                                            isInPr ? 'bg-blue-50/55 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300' : 
                                            'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                          }`}>
                                            {step.status}
                                          </span>
                                        </div>
                                        <p className="text-[11px] text-slate-450 dark:text-slate-500 mt-1 leading-relaxed font-sans">{step.description}</p>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                          </div>

                          {/* Right Column: Government Services & Required Documents */}
                          <div className="lg:col-span-5 space-y-6">
                            
                            {/* Government Services */}
                            <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                              <h3 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-200 mb-4.5 flex items-center gap-2">
                                <Award className="w-4.5 h-4.5 text-teal-500" />
                                <span>Government Services & Portals</span>
                              </h3>
                              <div className="space-y-3.5">
                                {detailsObj.services.map((srv, srvIdx) => (
                                  <div 
                                    key={srvIdx}
                                    className="p-3.5 rounded-xl border border-slate-105 dark:border-slate-850 hover:border-teal-500/20 transition-all flex items-start justify-between gap-3 text-xs"
                                  >
                                    <div className="space-y-1">
                                      <h4 className="font-poppins font-bold text-slate-800 dark:text-slate-200 leading-snug">{srv.name}</h4>
                                      <p className="text-[10px] text-slate-400 font-poppins">{srv.portal}</p>
                                    </div>
                                    <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-poppins font-bold border ${
                                      srv.urgency === 'High' ? 'bg-red-50 dark:bg-red-950/20 text-red-650 border-red-100/20' : 
                                      srv.urgency === 'Medium' ? 'bg-amber-50 dark:bg-amber-950/20 text-amber-650 border-amber-100/20' : 
                                      'bg-slate-50 dark:bg-slate-800 text-slate-400 border-slate-200/20'
                                    }`}>
                                      {srv.urgency} Priority
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Documents Required */}
                            <div className="rounded-3xl border border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
                              <h3 className="font-poppins font-bold text-sm text-slate-800 dark:text-slate-200 mb-4.5 flex items-center gap-2">
                                <FileText className="w-4.5 h-4.5 text-indigo-500" />
                                <span>Required Registry Documents</span>
                              </h3>
                              <div className="space-y-3">
                                {detailsObj.documents.map((doc, docIdx) => (
                                  <div 
                                    key={docIdx}
                                    className="p-3 rounded-xl border border-slate-105 dark:border-slate-855 flex items-center justify-between text-xs font-sans shadow-xs"
                                  >
                                    <div className="space-y-0.5">
                                      <h4 className="font-medium text-slate-700 dark:text-slate-250 truncate w-44">{doc.name}</h4>
                                      <p className="text-[9.5px] text-slate-400">{doc.type}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className={`text-[8.5px] font-poppins font-extrabold px-1.5 py-0.5 rounded ${
                                        doc.synced ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650' : 'bg-red-50 dark:bg-red-950/20 text-red-655'
                                      }`}>
                                        {doc.source}
                                      </span>
                                      {doc.synced ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                      ) : (
                                        <div className="w-4 h-4 rounded-full border border-slate-250 dark:border-slate-700 shrink-0 flex items-center justify-center">
                                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-650" />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                          </div>

                        </div>

                        {/* Interactive Sync Assistant CTA */}
                        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-850">
                          <button 
                            onClick={() => {
                              // If target is marriage, job, birth, relocation - let's set appropriate activeChatId
                              let chatTarget = 'new';
                              if (activeEventDetailsId === 'marriage') chatTarget = 'marriage';
                              if (activeEventDetailsId === 'job') chatTarget = 'job';
                              if (activeEventDetailsId === 'birth') chatTarget = 'baby';
                              if (activeEventDetailsId === 'new_house') chatTarget = 'relocation';
                              
                              setSidebarTab('chat')
                              setActiveChatId(chatTarget)
                              setActiveCategory(activeEventDetailsId || 'marriage')
                              handleSendPrompt(`I need assistance to set up procedures for "${eventObj.title}"`)
                            }}
                            className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-poppins font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                          >
                            <Bot className="w-4.5 h-4.5 animate-pulse" />
                            <span>Initialize Assistant Sync for {eventObj.title}</span>
                          </button>
                        </div>

                      </div>
                    );
                  })()
                )}
              </div>
            )}

            {/* Panel 4: Timelines Directory */}
            {sidebarTab === 'timeline' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-poppins font-extrabold">Civic Milestones Timeline</h2>
                  <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">
                    Trace your journey through life transitions and discover corresponding government setups, documents, and schemes.
                  </p>
                </div>

                {/* Animated Vertical Timeline */}
                <div className="relative pl-8 border-l-2 border-slate-200 dark:border-slate-800 ml-4 py-4 space-y-12">
                  {TIMELINE_STEPS.map((step, index) => {
                    const isCompleted = step.progress === 100;
                    const isInProgress = step.progress > 0 && step.progress < 100;
                    return (
                      <motion.div 
                        key={step.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                        className="relative group"
                      >
                        {/* Timeline point indicator */}
                        <div className={`absolute -left-[46px] top-1 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ring-4 ring-slate-50 dark:ring-slate-950 text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${
                          isCompleted 
                            ? 'bg-emerald-500' 
                            : isInProgress 
                              ? 'bg-blue-500 animate-pulse' 
                              : 'bg-slate-300 dark:bg-slate-750 text-slate-500'
                        }`}>
                          <span className="select-none">{step.icon}</span>
                        </div>

                        {/* Event Card */}
                        <motion.div 
                          whileHover={{ y: -4, scale: 1.01 }}
                          onClick={() => setActiveTimelineModalId(step.id)}
                          className="p-5.5 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer shadow-xs hover:shadow-md hover:border-blue-500/40 transition-all max-w-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <h4 className="font-poppins font-extrabold text-sm text-slate-850 dark:text-white flex items-center gap-2">
                              <span>{step.title}</span>
                              {isCompleted ? (
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-450 border border-emerald-100/20">Completed</span>
                              ) : isInProgress ? (
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 border border-blue-100/20">Active Route</span>
                              ) : (
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">Scheduled</span>
                              )}
                            </h4>
                            <p className="text-[10.5px] text-slate-450 dark:text-slate-500 font-poppins">Est. Registration Time: {step.estTime}</p>
                          </div>

                          {/* Progress display */}
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="w-24 bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-full rounded-full bg-gradient-to-r ${step.color}`} style={{ width: `${step.progress}%` }} />
                            </div>
                            <span className="text-[10px] font-poppins font-bold text-slate-700 dark:text-slate-350 w-8">{step.progress}%</span>
                            <ChevronRight className="w-4 h-4 text-slate-350 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </motion.div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Timeline Modal Details */}
                <AnimatePresence>
                  {activeTimelineModalId && (() => {
                    const stepObj = TIMELINE_STEPS.find(s => s.id === activeTimelineModalId);
                    if (!stepObj) return null;
                    return (
                      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[85vh] relative"
                        >
                          {/* Close button top right */}
                          <button 
                            onClick={() => setActiveTimelineModalId(null)}
                            className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-500 dark:text-slate-400 cursor-pointer text-xs w-7 h-7 flex items-center justify-center border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                          >
                            ✕
                          </button>

                          {/* Modal Header */}
                          <div className="p-6 pb-4 border-b border-slate-100 dark:border-slate-850 flex items-center gap-3.5">
                            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${stepObj.color} flex items-center justify-center text-white text-base shadow-sm shrink-0`}>
                              {stepObj.icon}
                            </div>
                            <div className="space-y-1">
                              <h3 className="font-poppins font-extrabold text-base text-slate-850 dark:text-white">
                                {stepObj.title} Milestones
                              </h3>
                              <p className="text-[10px] text-slate-400 font-poppins">
                                Est. processing time: {stepObj.estTime}
                              </p>
                            </div>
                          </div>

                          {/* Modal Scrollable Body */}
                          <div className="p-6 space-y-5.5 overflow-y-auto flex-1 text-xs">
                            
                            {/* Progress bar */}
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-450">
                                <span>Transition Progress</span>
                                <span>{stepObj.progress}%</span>
                              </div>
                              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                                <div className={`h-full rounded-full bg-gradient-to-r ${stepObj.color}`} style={{ width: `${stepObj.progress}%` }} />
                              </div>
                            </div>

                            {/* Government Schemes */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5 text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-450">
                                <Award className="w-4 h-4 text-teal-505" />
                                <span>Recommended Schemes</span>
                              </div>
                              <div className="space-y-2">
                                {stepObj.schemes.map((sch, i) => (
                                  <div key={i} className="p-3 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-955/20 font-sans font-medium text-slate-700 dark:text-slate-300 leading-normal flex items-start gap-2 shadow-3xs">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                                    <span>{sch}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Documents */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5 text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-450">
                                <FileText className="w-4 h-4 text-indigo-505" />
                                <span>Required Registry Documents</span>
                              </div>
                              <div className="space-y-2">
                                {stepObj.documents.map((doc, i) => (
                                  <div key={i} className="p-3 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-955/20 font-sans font-medium text-slate-700 dark:text-slate-300 leading-normal flex items-center justify-between shadow-3xs">
                                    <span className="truncate flex-1">{doc}</span>
                                    <span className="text-[8.5px] px-1.5 py-0.5 rounded font-poppins font-extrabold bg-blue-50 dark:bg-blue-900/25 text-blue-650 dark:text-blue-300 shrink-0">DigiLocker</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* AI Tips */}
                            <div className="space-y-2">
                              <div className="flex items-center gap-1.5 text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-450">
                                <Bot className="w-4 h-4 text-blue-500 animate-pulse" />
                                <span>AI Registry Tips</span>
                              </div>
                              <div className="space-y-2.5 rounded-2xl bg-gradient-to-tr from-blue-500/5 to-teal-500/5 border border-blue-100/20 dark:border-blue-955/30 p-4 font-sans text-slate-655 dark:text-slate-350 leading-relaxed">
                                {stepObj.aiTips.map((tip, i) => (
                                  <div key={i} className="flex gap-2">
                                    <span>•</span>
                                    <p>{tip}</p>
                                  </div>
                                ))}
                              </div>
                            </div>

                          </div>

                          {/* Modal Footer */}
                          <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border-t border-slate-100 dark:border-slate-850 flex justify-end shrink-0">
                            <button 
                              onClick={() => {
                                setSidebarTab('chat');
                                setActiveChatId(stepObj.id === 'new_home' ? 'relocation' : stepObj.id);
                                setActiveCategory(stepObj.id === 'new_home' ? 'new_house' : stepObj.id);
                                handleSendPrompt(`I need assistance for the "${stepObj.title}" step of my life timeline`);
                                setActiveTimelineModalId(null);
                              }}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-poppins font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Bot className="w-4 h-4" />
                              <span>Consult Assistant</span>
                            </button>
                          </div>

                        </motion.div>
                      </div>
                    );
                  })()}
                </AnimatePresence>

              </div>
            )}

            {/* Panel 5: Documents Cabinet */}
            {sidebarTab === 'documents' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-poppins font-extrabold">DigiLocker & Document Cabinet</h2>
                    <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Manage, sync, and manually upload identity attachments.</p>
                  </div>
                  <button 
                    onClick={() => {
                      const newDoc = { 
                        id: `doc-${Date.now()}`, 
                        name: 'Proof of Address (Utility Bill)', 
                        category: 'Proof of Address', 
                        linked: true, 
                        source: 'Manual Upload', 
                        date: new Date().toISOString().split('T')[0] 
                      }
                      setDocuments(prev => [...prev, newDoc])
                      alert('Simulated Upload successful! Utility Bill added.')
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-poppins font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Attachment</span>
                  </button>
                </div>

                <div className="rounded-2.5xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
                  <table className="w-full border-collapse text-left text-xs font-sans">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 text-slate-450 dark:text-slate-500 border-b border-slate-200/40 dark:border-slate-850 font-poppins font-bold text-[10px] uppercase tracking-wider">
                        <th className="p-4">Document Name</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Sync Source</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date Added</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                      {documents.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors text-slate-700 dark:text-slate-200">
                          <td className="p-4 font-bold flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-500" />
                            <span>{doc.name}</span>
                          </td>
                          <td className="p-4 text-slate-500 dark:text-slate-400">{doc.category}</td>
                          <td className="p-4 font-semibold text-slate-550">{doc.source}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-poppins font-bold ${
                              doc.linked 
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400' 
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                            }`}>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>{doc.linked ? 'Verified' : 'Unlinked'}</span>
                            </span>
                          </td>
                          <td className="p-4 text-slate-450">{doc.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Panel 6: Schemes Catalogue */}
            {sidebarTab === 'schemes' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-poppins font-extrabold text-slate-800 dark:text-white">Government Schemes & Direct Benefits</h2>
                  <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Explore matched financial subsidies, direct benefit transfers (DBT), and citizen assistance policies.</p>
                </div>

                {/* Filters, Categories & Search Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4.5 rounded-2.5xl border border-slate-200/50 dark:border-slate-800 shadow-sm">
                  {/* Category Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {['All', 'Student', 'Farmer', 'Women', 'Business', 'Senior Citizen'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedSchemeCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-xl font-poppins font-bold text-xs transition-all cursor-pointer border ${
                          selectedSchemeCategory === cat
                            ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200/40 dark:border-slate-850 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-850'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Search input */}
                  <div className="relative flex-1 max-w-sm">
                    <input
                      type="text"
                      placeholder="Search schemes or authorities..."
                      value={schemeSearch}
                      onChange={(e) => setSchemeSearch(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200/55 dark:border-slate-850 text-xs sm:text-sm rounded-xl pl-4 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-white"
                    />
                    {schemeSearch && (
                      <button 
                        onClick={() => setSchemeSearch('')}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-455 hover:text-slate-600 text-xs"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Schemes Grid */}
                {(() => {
                  const filtered = SCHEMES_CATALOG.filter(sch => {
                    const matchCat = selectedSchemeCategory === 'All' || sch.category === selectedSchemeCategory;
                    const matchSearch = !schemeSearch.trim() || 
                      sch.name.toLowerCase().includes(schemeSearch.toLowerCase()) ||
                      sch.authority.toLowerCase().includes(schemeSearch.toLowerCase()) ||
                      sch.eligibility.toLowerCase().includes(schemeSearch.toLowerCase());
                    return matchCat && matchSearch;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="text-center py-12 rounded-2.5xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 max-w-xl mx-auto space-y-3">
                        <Award className="w-8 h-8 text-slate-350 mx-auto" />
                        <h4 className="font-poppins font-extrabold text-sm text-slate-800 dark:text-white">No Matching Schemes</h4>
                        <p className="text-xs text-slate-450 dark:text-slate-500 max-w-xs mx-auto font-sans leading-relaxed">
                          Try adjustments to your filter categories or query terms. Sync additional documents to raise matching accuracy.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filtered.map((sch) => (
                        <motion.div 
                          key={sch.id}
                          whileHover={{ y: -4 }}
                          className="p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-all flex flex-col justify-between h-[360px]"
                        >
                          <div className="space-y-4">
                            {/* Scheme Header Tag */}
                            <div className="flex justify-between items-start gap-4">
                              <span className="text-[9.5px] px-2.5 py-1 rounded-md bg-emerald-555/10 text-emerald-600 dark:text-emerald-450 font-poppins font-bold border border-emerald-500/10">
                                {sch.match}% Eligibility Match
                              </span>
                              <span className="text-[9.5px] font-poppins font-bold text-slate-450 dark:text-slate-500 shrink-0">{sch.authority}</span>
                            </div>

                            {/* Name */}
                            <h3 className="font-poppins font-extrabold text-sm text-slate-850 dark:text-white leading-snug line-clamp-2">{sch.name}</h3>

                            <div className="space-y-2.5 text-[11px] font-sans text-slate-655 dark:text-slate-350">
                              {/* Eligibility */}
                              <div>
                                <strong className="font-poppins text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">Eligibility</strong>
                                <p className="line-clamp-2 leading-relaxed">{sch.eligibility}</p>
                              </div>
                              {/* Benefits */}
                              <div>
                                <strong className="font-poppins text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">Subsidies & Benefits</strong>
                                <p className="line-clamp-2 leading-relaxed text-blue-650 dark:text-blue-450 font-medium">{sch.benefits}</p>
                              </div>
                              {/* Required Documents */}
                              <div>
                                <strong className="font-poppins text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">Required Documents</strong>
                                <p className="truncate text-slate-450 dark:text-slate-500">{sch.documents.join(' • ')}</p>
                              </div>
                            </div>
                          </div>

                          {/* Footer Apply Button */}
                          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850 flex justify-end shrink-0">
                            <button 
                              onClick={() => {
                                setSidebarTab('chat')
                                handleSendPrompt(`How do I apply for the "${sch.name}"?`)
                              }}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-poppins font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer border border-transparent dark:border-slate-200/10 flex items-center gap-1"
                            >
                              <span>Apply Now</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Panel 7: User Settings */}
            {sidebarTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-poppins font-extrabold">System Settings & Connections</h2>
                  <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Configure profile data permissions and central registry syncs.</p>
                </div>

                <div className="rounded-2.5xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 p-6.5 shadow-sm max-w-2xl space-y-6">
                  
                  <div className="space-y-2">
                    <h3 className="font-poppins font-bold text-sm">DigiLocker Integration Status</h3>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/40 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-500 rounded-lg">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-850 dark:text-slate-150">Aadhaar Linked Certificate</p>
                          <p className="text-[10px] text-slate-400">Linked to Shauryapratap Singh (******1210)</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-600">Active Sync ✓</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-poppins font-bold text-sm">Theme Settings</h3>
                    <div className="flex gap-4">
                      <button 
                        onClick={toggleTheme}
                        className={`flex-1 py-3 border rounded-xl flex items-center justify-center gap-2 font-poppins text-xs font-bold cursor-pointer transition-all ${
                          !isDark ? 'border-blue-500 bg-blue-50/20 text-blue-650' : 'border-slate-200 dark:border-slate-850'
                        }`}
                      >
                        <Sun className="w-4 h-4 text-yellow-500" />
                        <span>Light Theme</span>
                      </button>
                      <button 
                        onClick={toggleTheme}
                        className={`flex-1 py-3 border rounded-xl flex items-center justify-center gap-2 font-poppins text-xs font-bold cursor-pointer transition-all ${
                          isDark ? 'border-blue-500 bg-blue-900/10 text-blue-400' : 'border-slate-205 dark:border-slate-850'
                        }`}
                      >
                        <Moon className="w-4 h-4 text-blue-600" />
                        <span>Dark Theme</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-850 flex justify-end gap-3.5">
                    <button 
                      onClick={() => setViewMode('landing')}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-xs font-poppins font-bold rounded-xl hover:bg-slate-50"
                    >
                      Return to Landing
                    </button>
                    <button 
                      onClick={() => alert('Settings successfully updated locally.')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-poppins font-bold rounded-xl shadow-sm"
                    >
                      Save Configuration
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>

        </main>

      </div>
    );
  }

  // Render Landing Page View Mode (default)
  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} font-sans antialiased transition-colors duration-300 relative overflow-hidden`}>
      
      {/* Dynamic Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 via-teal-500/5 to-indigo-500/5 dark:from-blue-950/20 dark:via-teal-950/10 dark:to-indigo-950/20 pointer-events-none z-0"></div>

      {/* Floating Particles in Hero */}
      <div className="absolute inset-0 max-h-[85vh] overflow-hidden pointer-events-none z-0">
        {particles.map((p) => (
          <div
            key={p.id}
            className={`particle ${p.isTeal ? 'particle-teal' : ''} particle-delay-${p.id % 6}`}
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: `${p.size}px`,
              height: `${p.size}px`
            }}
          />
        ))}
      </div>

      {/* Top Ribbon (Official digital portal indicator) */}
      <div className="relative z-50 bg-gradient-to-r from-blue-700 via-sky-600 to-teal-600 text-white text-[11px] sm:text-xs py-1.5 px-4 font-poppins flex justify-between items-center tracking-wide font-medium shadow-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-450 animate-pulse"></span>
          <span>Official Digital India Citizen Sandbox Integration</span>
        </div>
        <div className="flex items-center gap-4 text-slate-100">
          <span className="opacity-90 hidden md:inline">Secure DigiLocker Sync Enabled</span>
          <span className="font-semibold">MeitY (Govt. of India)</span>
        </div>
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full glassmorphism dark:glassmorphism-dark transition-all border-b border-white/20 dark:border-slate-800/40 shadow-sm backdrop-blur-md">
        <div className="container max-w-7xl mx-auto h-18 flex items-center justify-between px-4 sm:px-6">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white shadow-md relative overflow-hidden group">
              <span className="font-bold text-xl font-poppins tracking-wider select-none">J</span>
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-poppins font-extrabold text-xl tracking-tight text-gradient-primary">JeevanAI</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-poppins font-semibold border border-blue-200 dark:border-blue-800/30">Beta</span>
              </div>
              <p className="text-[9px] font-sans text-slate-500 dark:text-slate-400 -mt-1 tracking-wider uppercase font-semibold">Government Workflow Engine</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 font-poppins text-sm font-semibold">
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-blue-600 dark:text-blue-400 hover:opacity-90"
            >
              Home
            </button>
            <button 
              onClick={() => scrollToSection('features')}
              className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => scrollToSection('about')}
              className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              About
            </button>
          </nav>

          {/* Action Buttons & Theme Toggler */}
          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors shadow-sm"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4.5 h-4.5 text-yellow-500" /> : <Moon className="w-4.5 h-4.5 text-blue-600" />}
            </button>

            {/* Go to Dashboard Trigger Button */}
            <button 
              onClick={() => setViewMode('dashboard')}
              className="px-4.5 py-2.5 text-xs font-semibold font-poppins rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
            >
              <LayoutDashboard className="w-4 h-4 text-gradient-primary" />
              <span>Go to Dashboard</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 pt-16 pb-20 md:py-24 overflow-hidden">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-500/10 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 text-xs font-semibold font-poppins border border-blue-200/50 dark:border-blue-800/20 shadow-sm backdrop-blur-sm"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-500" />
              <span>ChatGPT Core + Apple design + Digital India APIs</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-4.5xl sm:text-5.5xl md:text-6.5xl font-poppins font-extrabold tracking-tight leading-[1.05]"
            >
              Life Changes.<br />
              <span className="text-gradient-primary">We'll Handle The Government Work.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="text-base sm:text-lg md:text-xl text-slate-500 dark:text-slate-455 font-sans leading-relaxed max-w-2xl mx-auto lg:mx-0"
            >
              An AI-powered civic assistant that guides citizens through government services based on real-life events. Direct integrations to DigiLocker, PAN registries, and EPFO claim pipelines.
            </motion.p>

            {/* Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <button 
                onClick={() => setViewMode('dashboard')}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-bold font-poppins rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-lg active:scale-97 cursor-pointer group"
              >
                <span>Start Journey</span>
                <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => setSimulatedChatOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 text-sm font-bold font-poppins rounded-2xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all shadow-md active:scale-97 cursor-pointer"
              >
                <Bot className="w-4.5 h-4.5 text-blue-500 animate-pulse" />
                <span>Talk with AI</span>
              </button>
            </motion.div>

            {/* Quick Interactive Prompt Suggestions */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="pt-4 border-t border-slate-200/50 dark:border-slate-900 max-w-xl mx-auto lg:mx-0"
            >
              <p className="text-[10px] font-poppins font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-center lg:text-left mb-2.5">
                Tell JeevanAI what is happening in your life:
              </p>
              <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start">
                {SAMPLE_PROMPTS.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setPromptText(prompt.text)
                      setSimulatedChatOpen(true)
                      handleSendPrompt(prompt.text)
                    }}
                    className="py-2 px-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-blue-450 dark:hover:border-blue-900 hover:bg-blue-50/20 dark:hover:bg-blue-950/10 cursor-pointer transition-all font-medium text-slate-650 dark:text-slate-350"
                  >
                    {prompt.icon} {prompt.text.substring(0, 24)}...
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right Side: AI Premium Illustration using Floating Cards */}
          <div className="lg:col-span-5 relative h-112 w-full flex items-center justify-center lg:justify-end mt-8 lg:mt-0">
            <div className="relative w-88 sm:w-96 h-96">
              
              {/* Back Decorative Blur Orb */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-gradient-to-tr from-blue-500 to-teal-400 blur-3xl opacity-30 animate-pulse pointer-events-none"></div>

              {/* Floating Card 1: DigiLocker integration */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-0 w-64 p-4.5 rounded-2.5xl glassmorphism dark:glassmorphism-dark shadow-premium border border-white/40 dark:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-500">
                    <ShieldCheck className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h4 className="font-poppins font-bold text-xs">DigiLocker Integration</h4>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">Secure Credentials Verified ✓</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 2: AI Recommendations status */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute top-28 right-0 w-68 p-4.5 rounded-2.5xl bg-white dark:bg-slate-900 shadow-premium border border-slate-200/80 dark:border-slate-800"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-500 mt-0.5">
                    <Sparkles className="w-5.5 h-5.5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-poppins font-bold text-xs">AI Scheme matching</h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">Checking Udyam Eligibility...</p>
                    <div className="mt-2 flex gap-1.5">
                      <span className="text-[9px] px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-semibold border border-blue-100 dark:border-blue-900/30">Jan Samarth Sync</span>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 3: Recent application timelines */}
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-4 left-6 w-72 p-4.5 rounded-2.5xl glassmorphism dark:glassmorphism-dark shadow-premium border border-white/40 dark:border-slate-800"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2 mb-2">
                  <span className="text-[9px] font-poppins font-extrabold uppercase tracking-wider text-slate-400">Citizen Dashboard</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-300 font-semibold">Active File</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-500 flex items-center justify-center font-bold text-xs">💍</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-poppins font-bold text-xs truncate">Marriage Certificate Application</h4>
                    <p className="text-[9.5px] text-slate-400 dark:text-slate-500 mt-0.5">Municipal Review (Est: 2 days)</p>
                  </div>
                </div>
              </motion.div>

              {/* Decorative Floating Chakras / Circles */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/3 left-1/3 w-8 h-8 rounded-full border-2 border-dashed border-teal-550/20 dark:border-teal-550/10 pointer-events-none"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute bottom-1/3 right-1/4 w-12 h-12 rounded-full border border-dashed border-blue-550/20 dark:border-blue-550/10 pointer-events-none"
              />
            </div>
          </div>

        </div>
      </section>

      {/* Life Event Cards Section */}
      <section id="life-events" className="relative z-10 py-20 bg-slate-100/30 dark:bg-slate-900/10 border-y border-slate-200/50 dark:border-slate-900">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-poppins font-extrabold tracking-tight">Structured Life Events Directories</h2>
            <p className="text-sm sm:text-base text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
              Choose the change currently occurring in your life. JeevanAI maps corresponding central, state, and local government forms for you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {lifeEvents.map((event, idx) => {
              const isSelected = selectedEvent === event.id
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  onClick={() => setSelectedEvent(isSelected ? null : event.id)}
                  className="group relative cursor-pointer"
                >
                  <div className={`h-full rounded-2.5xl border p-6 bg-white dark:bg-slate-900/80 transition-all duration-350 flex flex-col justify-between ${
                    isSelected 
                      ? 'border-teal-500 dark:border-teal-500/80 ring-2 ring-teal-550/10 shadow-premium' 
                      : 'border-slate-200/60 dark:border-slate-800/60 hover:border-slate-350 dark:hover:border-slate-700/80 hover:shadow-premium hover:-translate-y-1'
                  }`}>
                    
                    {/* Top Section */}
                    <div>
                      <div className="flex justify-between items-start mb-5">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center border border-slate-100 dark:border-slate-850 shadow-sm">
                          {event.icon}
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-655 dark:text-blue-300 font-poppins font-bold border border-blue-100 dark:border-blue-900/20">
                          {event.schemeCount} Schemes
                        </span>
                      </div>

                      <h3 className="text-base font-poppins font-extrabold text-slate-800 dark:text-white mb-2.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {event.description}
                      </p>
                    </div>

                    {/* Expandable procedures drawer */}
                    <div className="mt-5">
                      <AnimatePresence initial={false}>
                        {isSelected ? (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden border-t border-slate-100 dark:border-slate-800/80 pt-3.5 space-y-2.5"
                          >
                            <p className="text-[9.5px] font-poppins font-bold uppercase tracking-wider text-teal-650 dark:text-teal-400">Mapped Pipelines:</p>
                            <ul className="space-y-2">
                              {event.popularProcedures.map((proc, pIdx) => (
                                <li 
                                  key={pIdx}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setPromptText(`I need help filing documents for "${proc}" under "${event.title}".`)
                                    setSimulatedChatOpen(true)
                                    handleSendPrompt(`I need help filing documents for "${proc}" under "${event.title}".`)
                                  }} 
                                  className="text-[11.5px] text-slate-600 dark:text-slate-355 hover:text-blue-650 dark:hover:text-blue-400 flex items-center gap-1.5 cursor-pointer font-medium"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                  <span className="flex-1 truncate">{proc}</span>
                                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        ) : (
                          <div className="text-[11px] font-poppins font-bold text-slate-400 dark:text-slate-500 flex items-center justify-between border-t border-slate-50 dark:border-slate-855 pt-3 mt-3">
                            <span className="underline group-hover:text-blue-500">Expand Checklists</span>
                            <ChevronDown className="w-4 h-4 text-slate-300 group-hover:text-slate-400 transition-transform group-hover:translate-y-0.5" />
                          </div>
                        )}
                      </AnimatePresence>
                    </div>

                  </div>
                </motion.div>
              )
            })}
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 py-20 md:py-24">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 text-teal-650 dark:text-teal-400 text-xs font-semibold font-poppins mb-3 border border-teal-200/50 dark:border-teal-900/30"
            >
              <span>Built for High Performance E-Governance</span>
            </motion.div>
            <h2 className="text-3xl sm:text-4xl font-poppins font-extrabold tracking-tight">Civic Workflows Re-imagined</h2>
            <p className="text-sm sm:text-base text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
              Say goodbye to confusing websites. JeevanAI organizes central & state workflows into responsive, intuitive digital paths.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="p-6.5 rounded-2.5xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 hover:border-blue-500/20 dark:hover:border-blue-900/30 hover:shadow-premium hover:-translate-y-0.5 transition-all flex gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center border border-slate-100 dark:border-slate-850 shadow-sm shrink-0">
                  {feat.icon}
                </div>
                <div>
                  <h3 className="font-poppins font-extrabold text-sm text-slate-800 dark:text-white mb-2">{feat.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{feat.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* About Section */}
      <section id="about" className="relative z-10 py-20 bg-slate-100/50 dark:bg-slate-900/20 border-t border-slate-250/20 dark:border-slate-800/40">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-3xl sm:text-4xl font-poppins font-extrabold tracking-tight">The Vision for Smarter Citizens</h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-450 leading-relaxed font-sans">
              JeevanAI is a prototype designed to bridge the gap between complex governmental infrastructure and everyday citizens. Whether you are welcoming a child, relocating across states, or registering an enterprise, our platform automates the indexing of paperwork.
            </p>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-450 leading-relaxed font-sans">
              Leveraging API endpoints of the Unified Mobile Application for New-age Governance (UMANG), ServicePlus, and DigiLocker databases, JeevanAI makes civic duties frictionless, conversational, and completely transparent.
            </p>
            <div className="flex gap-4">
              <a 
                href="https://digitalindia.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-poppins font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>Digital India Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a 
                href="https://www.digilocker.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-poppins font-bold text-teal-650 dark:text-teal-400 hover:underline"
              >
                <span>DigiLocker Services</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-premium space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-teal-500/10 to-transparent rounded-bl-full pointer-events-none"></div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-500">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-poppins font-bold text-sm">Security & Privacy First</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Zero-knowledge citizen details encryption</p>
                </div>
              </div>

              <ul className="space-y-3.5">
                <li className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                  <span><strong>DigiLocker Encrypted Sync</strong>: All documents are linked in memory and never stored in secondary storage databases.</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0"></span>
                  <span><strong>TLS 1.3 Transport Security</strong>: Government APIs are accessed via high-encryption protocols with dynamic session keys.</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs text-slate-650 dark:text-slate-350">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0"></span>
                  <span><strong>Citizen Autonomy</strong>: Revoke permission tokens instantly directly in the user profile dashboard settings.</span>
                </li>
              </ul>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200/60 dark:border-slate-900 bg-slate-100/40 dark:bg-slate-950/40 py-12 px-4 sm:px-6">
        <div className="container max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-550 flex items-center justify-center text-white font-bold font-poppins">J</div>
              <span className="font-poppins font-extrabold text-lg text-gradient-primary">JeevanAI</span>
            </div>
            <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed max-w-sm">
              Making official government filing pipelines conversational, responsive, and secure. Helping Indian families coordinate major life transitions with digital dignity.
            </p>
          </div>

          <div>
            <h4 className="font-poppins font-bold text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">Useful Links</h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:underline hover:text-blue-500">Home</button></li>
              <li><button onClick={() => scrollToSection('features')} className="hover:underline hover:text-blue-500">Features</button></li>
              <li><button onClick={() => scrollToSection('about')} className="hover:underline hover:text-blue-500">About Visage</button></li>
              <li><button onClick={() => setSimulatedChatOpen(true)} className="hover:underline hover:text-blue-500">Interactive Chat</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-poppins font-bold text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">Citizen Resources</h4>
            <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li><a href="https://uidai.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-500">Aadhaar Portal (UIDAI)</a></li>
              <li><a href="https://umang.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-500">UMANG Portal</a></li>
              <li><a href="https://services.india.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-500">National Service Directory</a></li>
              <li><a href="https://www.india.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-blue-500">National Portal of India</a></li>
            </ul>
          </div>

        </div>

        <div className="container max-w-7xl mx-auto border-t border-slate-200/40 dark:border-slate-900/60 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="text-[10px] text-slate-450 dark:text-slate-500">
              Disclaimer: JeevanAI is a mockup concept designed for civic workflow visualization. It has no structural or legal affiliation with the Government of India.
            </p>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1">
              © 2026 JeevanAI Services. Designed with Apple & ChatGPT UX guidelines.
            </p>
          </div>
          <div className="flex gap-4 text-[10px] text-slate-450 dark:text-slate-500 font-medium">
            <a href="#" className="hover:text-blue-500 hover:underline">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-blue-500 hover:underline">Terms of Use</a>
          </div>
        </div>
      </footer>

      {/* Floating Simulated AI Chat Panel (ChatGPT Panel Drawer) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setSimulatedChatOpen(!simulatedChatOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-teal-550 hover:from-blue-700 hover:to-teal-600 text-white flex items-center justify-center shadow-lg hover:shadow-xl active:scale-95 transition-all relative group cursor-pointer border border-white/20"
          aria-label="Toggle chatbot"
        >
          {simulatedChatOpen ? (
            <span className="font-bold text-xl select-none">×</span>
          ) : (
            <MessageSquareCode className="w-6 h-6" />
          )}
          
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 border-2 border-white dark:border-slate-950 rounded-full"></span>
          
          <span className="absolute right-16 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-poppins font-medium shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:inline">
            Need prompt support? Ask JeevanAI
          </span>
        </button>

        {/* Chat Drawer container */}
        <AnimatePresence>
          {simulatedChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="absolute bottom-18 right-0 w-88 sm:w-96 h-128 rounded-2.5xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                  <div>
                    <h4 className="font-poppins font-bold text-xs">JeevanAI Digital Officer</h4>
                    <p className="text-[9px] text-slate-450">Active Digital India e-Filing Module</p>
                  </div>
                </div>
                <div>
                  <span className="text-[9px] font-poppins bg-blue-900/80 text-blue-200 border border-blue-800/40 px-2 py-0.5 rounded-full font-semibold">Sandbox API</span>
                </div>
              </div>

              {/* Chat Messages scroll area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs font-sans shadow-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-white dark:bg-slate-800 border border-slate-200/50 dark:border-slate-800/50 text-slate-850 dark:text-slate-100 rounded-bl-none'
                    }`}>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input form area */}
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="Type a life change query..."
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 text-xs rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:ring-1.5 focus:ring-blue-550"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleSendPrompt()
                      }
                    }}
                  />
                  <button 
                    onClick={() => handleSendPrompt()}
                    className="absolute right-1.5 p-1.5 rounded-lg text-slate-400 hover:text-blue-650 dark:hover:text-blue-400"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-[8px] text-center text-slate-400 dark:text-slate-500 mt-2 font-poppins">
                  Powered by National e-Governance Division (NeGD) Sandbox APIs
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  )
}
