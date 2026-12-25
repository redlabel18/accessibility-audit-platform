import {
  LayoutDashboard,
  CirclePlus,
  History,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  matchExact?: boolean;
}

export const APP_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    matchExact: true,
  },
  {
    label: "New Scan",
    href: "/scans/new",
    icon: CirclePlus,
    matchExact: true,
  },
  {
    label: "Scan History",
    href: "/scans",
    icon: History,
    matchExact: false,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    matchExact: true,
  },
];

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.matchExact) {
    return pathname === item.href;
  }
  if (item.href === "/scans") {
    return (
      pathname === "/scans" ||
      (pathname.startsWith("/scans/") && !pathname.startsWith("/scans/new"))
    );
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
