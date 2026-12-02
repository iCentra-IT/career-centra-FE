import React from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import {
  DashboardIcon,
  EnrolmentsHistoryIcon,
  PlayCircleIcon,
  TicketIcon,
  FacilitatorGroupIcon,
  TagIcon,
  ProfileIcon,
  CouponsIcon,
  CertificatesIcon,
  SettingsIcon,
  StarIcon,
  HandshakeIcon,
  BlogIcon,
} from "@/components/dashboard/nav-icons";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: <DashboardIcon />, exact: true },
  { label: "Enrolments History", href: "/admin/enrollments", icon: <EnrolmentsHistoryIcon /> },
  { label: "Program", href: "/admin/programs", icon: <PlayCircleIcon /> },
  { label: "Career Path", href: "/admin/career-paths", icon: <TicketIcon /> },
  { label: "Facilitator", href: "/admin/facilitators", icon: <FacilitatorGroupIcon /> },
  { label: "Cohorts", href: "/admin/cohorts", icon: <TagIcon /> },
  { label: "Question Banks", href: "/admin/question-banks", icon: <CertificatesIcon /> },
  { label: "Reviews", href: "/admin/reviews", icon: <StarIcon /> },
  { label: "Carts", href: "/admin/carts", icon: <CouponsIcon /> },
  { label: "Users", href: "/admin/users", icon: <ProfileIcon /> },
  { label: "Coupons", href: "/admin/coupons", icon: <CouponsIcon /> },
  { label: "Automatic Discounts", href: "/admin/automatic-discounts", icon: <TagIcon /> },
  { label: "Referral Partners", href: "/admin/partners", icon: <HandshakeIcon /> },
  { label: "Certificates", href: "/admin/certificates", icon: <CertificatesIcon /> },
  {
    label: "Blog",
    href: "/admin/blog",
    icon: <BlogIcon />,
    children: [
      { label: "Posts", href: "/admin/blog" },
      { label: "Categories", href: "/admin/blog/categories" },
      { label: "Comments", href: "/admin/blog/comments" },
      { label: "Analytics", href: "/admin/blog/analytics" },
      { label: "Newsletter", href: "/admin/blog/newsletter" },
    ],
  },
  {
    label: "CRM",
    href: "/admin/crm/leads",
    icon: <HandshakeIcon />,
    children: [
      { label: "Leads", href: "/admin/crm/leads" },
      { label: "Follow-up Tasks", href: "/admin/crm/tasks" },
      { label: "Lead Magnets", href: "/admin/crm/lead-magnets" },
      { label: "Campaigns", href: "/admin/crm/campaigns" },
    ],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: <SettingsIcon />,
    children: [
      { label: "Profile", href: "/admin/profile" },
      { label: "Exchange Rates", href: "/admin/exchange-rates" },
    ],
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50">
      <Sidebar items={NAV_ITEMS} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
