import { IconType } from "react-icons";
import {
  FaHome as Home,
  FaUsers as Users,
  FaBookOpen as BookOpen,
  FaFileAlt as FileText,
  FaCog as Settings,
} from "react-icons/fa";


export interface SideTab {
  name: string;
  icon: IconType;
  baseUrl: string;
  subtabs: { name: string; icon: IconType }[];
}

const sideTabs: SideTab[] = [
  // { name: 'My Event', icon: Home, baseUrl: '/events', subtabs: [] },
  { name: 'Dashboard', icon: Home, baseUrl: 'dashboard', subtabs: [] },
  {
    name: 'Registration',
    icon: Users,
    baseUrl: 'registration',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Create User', icon: Users },
      { name: 'Registration Form', icon: FileText },
      { name: 'Conference Registrations', icon: Users },
      { name: 'Workshop Registrations', icon: Users },
      { name: 'Accompanying Registrations', icon: Users },
      { name: 'Benquet Registrations', icon: Users },
      { name: 'Workshop Category', icon: FileText },
      { name: 'Card Profile', icon: FileText },
      { name: 'Assign Profile', icon: FileText },
      { name: 'Slab Categories', icon: FileText },
      { name: 'Workshops', icon: FileText },
      { name: 'Benquets', icon: FileText },
      { name: 'Discount Codes', icon: FileText },
      { name: 'Cancellation Policy T&C', icon: FileText },
      { name: 'Registration Settings', icon: Settings },
    ],
  },
  {
    name: 'Sponsors',
    icon: Users,
    baseUrl: 'sponsor',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Sponsors', icon: FileText },
      { name: 'Registration Quota', icon: FileText },
      { name: 'Accommodation Quota', icon: FileText },
      { name: 'Travel Quota', icon: FileText },
      { name: 'Assign Booth', icon: FileText },
      { name: 'Hall Name', icon: FileText },
      { name: 'Booths', icon: FileText },
    ],
  },
  {
    name: 'Travel',
    icon: Users,
    baseUrl: 'travel',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Travels', icon: FileText },
      { name: 'Travel Agent', icon: FileText },
      { name: 'Assign Travel', icon: FileText },
      { name: 'Transfer Travel', icon: FileText },
    ],
  },
  {
    name: 'Accomodation',
    icon: Users,
    baseUrl: 'accomodation',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'All Accomodation', icon: FileText },
      { name: 'Add Accomodation', icon: FileText },
      { name: 'Hotels', icon: FileText },
      { name: 'Transfer Accomodation', icon: FileText },
    ],
  },
  {
    name: 'Accounting',
    icon: Users,
    baseUrl: 'accounting',
    subtabs: [
      { name: 'Summary', icon: FileText },
      { name: 'Expense Category', icon: FileText },
      { name: 'Expense Head', icon: FileText },
      { name: 'All Expenses', icon: FileText },
      { name: 'Record Expense', icon: FileText },
      { name: 'Income', icon: FileText },
      { name: 'Record Income', icon: FileText },
      
    ],
  },
  {
    name: 'Bulk Registration',
    icon: Users,
    baseUrl: 'bulk',
    subtabs: [
      { name: 'Registration', icon: FileText },
    ],
  },
];

export default sideTabs