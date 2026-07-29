import {
  Home,
  Users,
  BookOpen,
  FileText,
  Settings,
  LayoutDashboard,
  UserPlus,
  ClipboardList,
  BadgePercent,
  Building2,
  Plane,
  Hotel,
  Wallet,
  FileSpreadsheet,
  Ticket,
  Receipt,
  Tag,
  ClipboardCheck,
  LucideIcon,
  ScanLine,
  ShieldCheck,
  QrCode,
  Database,
  Key,
  AppWindowIcon,
  LifeBuoy,
} from "lucide-react";

export interface SideTab {
  name: string;
  icon: LucideIcon;
  baseUrl: string;
  subtabs: { name: string; icon: LucideIcon }[];
}

const sideTabs: SideTab[] = [
  {
    name: 'Home',
    icon: Home,
    baseUrl: '',
    subtabs: [],
  },

  {
    name: 'Dashboard',
    icon: LayoutDashboard,
    baseUrl: 'dashboard',
    subtabs: [],
  },

  {
    name: 'Registration',
    icon: Users,
    baseUrl: 'registration',
    subtabs: [
      { name: 'Summary', icon: ClipboardList },
      { name: 'Conference Registrations', icon: Users },
      { name: 'Slab Categories', icon: Tag },
      { name: 'Signup Users', icon: UserPlus },
      { name: 'Create User', icon: UserPlus },

      { name: 'Workshop Registrations', icon: Users },
      { name: 'Workshops', icon: BookOpen },
      { name: 'Workshop Category', icon: Tag },

      { name: 'Badge Card Profile', icon: BadgePercent },
      { name: 'Assign Profile', icon: ClipboardCheck },

      { name: 'Accompanying Registrations', icon: Users },
      { name: 'Benquet Registrations', icon: Users },
      { name: 'Benquets', icon: Ticket },

      { name: 'Discount Codes', icon: BadgePercent },
      { name: 'Cancellation Policy T&C', icon: FileText },
      { name: 'Registration Form', icon: FileText },
      { name: 'Registration Settings', icon: Settings },
    ],
  },

  {
    name: 'Sponsors',
    icon: Building2,
    baseUrl: 'sponsor',
    subtabs: [
      { name: 'Summary', icon: ClipboardList },
      { name: 'All Sponsors', icon: Users },
      { name: 'Registration Quota', icon: FileSpreadsheet },
      { name: 'Workshop Quota', icon: FileSpreadsheet },
      { name: 'Accommodation Quota', icon: Hotel },
      { name: 'Travel Quota', icon: Plane },
      { name: 'Assign Booth', icon: ClipboardCheck },
      { name: 'Hall Name', icon: Building2 },
      { name: 'Booths', icon: Ticket },
    ],
  },

  {
    name: 'Travel',
    icon: Plane,
    baseUrl: 'travel',
    subtabs: [
      { name: 'All Travels', icon: Plane },
      { name: 'Travel Agent', icon: Users },
      { name: 'Assign Travel', icon: ClipboardCheck },
      { name: 'Transfer Travel', icon: Plane },
    ],
  },

  {
    name: 'Accomodation',
    icon: Hotel,
    baseUrl: 'accomodation',
    subtabs: [
      { name: 'All Accomodation', icon: Hotel },
      { name: 'Rooms', icon: Building2 },
      { name: 'Transfer Accomodation', icon: ClipboardCheck },
    ],
  },

  {
    name: 'Accounting',
    icon: Wallet,
    baseUrl: 'accounting',
    subtabs: [
      { name: 'Expense Category', icon: Tag },
      { name: 'Expense Head', icon: Receipt },
      { name: 'All Expenses', icon: FileSpreadsheet },
      { name: 'Record Expense', icon: FileText },
      { name: 'Expense Note', icon: FileText },
      { name: 'Income', icon: Wallet },
      { name: 'Record Income', icon: FileText },
    ],
  },

  {
    name: 'Bulk Registration',
    icon: FileSpreadsheet,
    baseUrl: 'bulk',
    subtabs: [{ name: 'Registration', icon: ClipboardList }],
  },

  {
    name: 'Onsite',
    icon: Building2,
    baseUrl: 'onsite',
    subtabs: [
      { name: 'Dashboard', icon: LayoutDashboard },
      { name: 'Data Import', icon: Database },
      { name: 'Spot Registration', icon: UserPlus },
      { name: 'Send QR Codes', icon: QrCode },
      { name: 'Scan Categories', icon: ScanLine },
      { name: 'Privileges', icon: ShieldCheck },
      { name: 'Generate Login Key', icon: Key },
      { name: 'Badge Card Profile', icon: UserPlus },
    ],
  },

  {
    name: 'Event App',
    icon: AppWindowIcon,
    baseUrl: 'eventapp',
    subtabs: [
      { name: 'Event Info', icon: LayoutDashboard },
      // { name: 'Data Import', icon: Database },
      // { name: 'Spot Registration', icon: UserPlus },
      // { name: 'Send QR Codes', icon: QrCode },
      // { name: 'Scan Categories', icon: ScanLine },
      // { name: 'Privileges', icon: ShieldCheck },
      // { name: 'Generate Login Key', icon: Key },
      // { name: 'Badge Card Profile', icon: UserPlus },
    ],
  },

  

{
  name: "Support",
  icon: LifeBuoy,
  baseUrl: "support",
  subtabs: [
    {
      name: "Raise A Ticket",
      icon: Ticket,
    },
  ],
}
]

export default sideTabs;
