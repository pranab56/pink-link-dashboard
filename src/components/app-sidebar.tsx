"use client"

import * as React from "react"
import {
  BookOpen,
  CreditCard,
  Frame,
  Map,
  PieChart,
  Trophy,
  SquareTerminal,
  Users,
  ShieldCheck,
  ChartLine,
  Briefcase,
  Bug,
  Settings,
  Gift,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { useGetProfileQuery } from "@/features/profile/profileApi"
import { useGetRolePermissionQuery } from "@/features/employee/employeeApi"
import { baseURL } from "@/utils/BaseURL"
import { useSelector } from "react-redux"

const base_path = "/dashboard"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: `${base_path}/overview`,
      icon: SquareTerminal,
    },
    {
      title: "Users",
      url: `${base_path}/users`,
      icon: Users,
    },
    {
      title: "Subscriptions",
      url: "#",
      icon: CreditCard,
      items: [
        {
          title: "Plans",
          url: `${base_path}/subscription/plan`,
        },
        {
          title: "Transactions",
          url: `${base_path}/subscription/transactions`,
        },
      ],
    },
    {
      title: "Courses",
      url: `${base_path}/course`,
      icon: BookOpen,

    },
    {
      title: "Tournaments",
      url: `${base_path}/tournaments`,
      icon: Trophy,
    }, {
      title: "Moderation",
      url: "#",
      icon: ShieldCheck,
      items: [
        {
          title: "Posts",
          url: `${base_path}/moderations`,
        }
      ],
    },

    {
      title: "Support",
      url: `${base_path}/support`,
      icon: Bug,
    },
    {
      title: "Employees",
      url: `${base_path}/employee`,
      icon: Briefcase,
    },
    {
      title: "Settings",
      url: `${base_path}/settings`,
      icon: Settings,
    },
  ],
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: response } = useGetProfileQuery({});
  const profileData = response?.data;

  const reduxUser = useSelector((state: any) => state.auth?.user);
  const activeUser = profileData || reduxUser;

  const { data: rolePermissionResponse } = useGetRolePermissionQuery({ page: 1, limit: 100 });
  const rolePermissions = rolePermissionResponse?.data || [];

  const user = {
    name: activeUser?.fullName || "User",
    email: activeUser?.email || "",
    avatar: activeUser?.profile
      ? (activeUser.profile.replace(/\\/g, "/").startsWith("http") || activeUser.profile.replace(/\\/g, "/").startsWith("blob:")
        ? activeUser.profile.replace(/\\/g, "/")
        : `${baseURL}/${activeUser.profile.replace(/\\/g, "/")}`)
      : "",
  };

  const userRole = activeUser?.role || "";

  const userPermissions = React.useMemo(() => {
    if (!activeUser) {
      console.log("AppSidebar Debug - No activeUser yet");
      return [];
    }

    const normalizedUserRole = String(activeUser.role || "").trim().toLowerCase();
    console.log("AppSidebar Debug - activeUser.role:", activeUser.role, "normalized:", normalizedUserRole);
    console.log("AppSidebar Debug - rolePermissions fetched:", rolePermissions);

    // First, find the permissions from the /rolePermission API for this role
    const matchedRolePermission = rolePermissions.find(
      (item: any) => String(item.role || "").trim().toLowerCase() === normalizedUserRole
    );
    console.log("AppSidebar Debug - matchedRolePermission object:", matchedRolePermission);

    if (matchedRolePermission && Array.isArray(matchedRolePermission.permission)) {
      const perms = matchedRolePermission.permission.map((p: any) => String(p).trim().toLowerCase());
      console.log("AppSidebar Debug - permissions found from rolePermission API:", perms);
      return perms;
    }

    // Predefined fallback map of roles and permissions based on system configuration
    const fallbackMap: Record<string, string[]> = {
      super_admin: ["users", "subscriptions", "courses", "tournaments", "moderation", "support", "employees", "settings"],
      supabase: ["users", "subscriptions"],
      support_manager: ["users", "subscriptions"],
      content_moderator: ["users", "subscriptions"],
      emon: ["moderation"],
    };

    if (fallbackMap[normalizedUserRole]) {
      console.log("AppSidebar Debug - Using fallback map permissions for role:", normalizedUserRole, fallbackMap[normalizedUserRole]);
      return fallbackMap[normalizedUserRole];
    }

    // Fallback: Parse from activeUser.permissions/permission
    const rawPermissions = activeUser.permissions || activeUser.permission || [];
    const arrayInput = Array.isArray(rawPermissions) ? rawPermissions : [rawPermissions];

    const parsedPermissions: string[] = [];
    arrayInput.forEach((item) => {
      if (typeof item === 'string') {
        if (item.includes('permission:')) {
          const match = item.match(/permission\s*:\s*\[([^\]]+)\]/);
          if (match && match[1]) {
            const parts = match[1].split(',');
            parts.forEach((p) => {
              const clean = p.replace(/['"\s]/g, '').trim().toLowerCase();
              if (clean) parsedPermissions.push(clean);
            });
          }
        } else {
          parsedPermissions.push(item.trim().toLowerCase());
        }
      } else if (item && typeof item === 'object') {
        const perms = item.permission || item.permissions || [];
        if (Array.isArray(perms)) {
          perms.forEach((p) => parsedPermissions.push(String(p).trim().toLowerCase()));
        }
      }
    });

    console.log("AppSidebar Debug - parsed permissions fallback:", parsedPermissions);
    return parsedPermissions;
  }, [activeUser, rolePermissions]);

  const filteredNavMain = React.useMemo(() => {
    console.log("AppSidebar Debug - filteredNavMain userRole:", userRole, "userPermissions:", userPermissions);
    return data.navMain.filter((item) => {
      // Super Admin sees everything
      if (userRole === "super_admin") return true;

      // Dashboard / Overview is public to all logged in admins
      if (item.title === "Dashboard") return true;

      const itemTitleLower = item.title.toLowerCase();

      // Check if permission matches the title, handling singular/plural mappings (e.g., courses <-> course)
      const isMatched = userPermissions.some((perm: string) => {
        const p = String(perm).trim().toLowerCase();
        return (
          p === itemTitleLower ||
          p === itemTitleLower.replace(/s$/, "") ||
          itemTitleLower === p.replace(/s$/, "")
        );
      });

      console.log(`AppSidebar Debug - Sidebar Item [${item.title}] isMatched:`, isMatched);
      return isMatched;
    });
  }, [activeUser, userRole, userPermissions]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="flex flex-col items-center justify-center p-4">
        <Image src="/logo.svg" alt="Logo" width={500} height={500} className=" w-auto h-auto object-cover" />
        {/* <div className="text-[10px] text-emerald-400 font-mono mt-1 select-all bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-900/50">
          Role: {activeUser?.role || "none"} | Perms: {JSON.stringify(userPermissions)}
        </div> */}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />

      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
