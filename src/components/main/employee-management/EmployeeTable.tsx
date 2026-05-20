"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import PageLimit from "@/components/common/pagelimit/PageLimit";
import type { PaginationData } from "@/components/common/pagelimit/PageLimit";
import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetAllUserQuery } from "@/features/users/usersApi";
import { useGetRolePermissionQuery } from "@/features/employee/employeeApi";
import {
  findRolePermissionByRole,
  formatRoleLabel,
  isEmployeeRole,
  permissionsToLabels,
} from "@/features/employee/employeeUtils";

export type Employee = {
  id: string;
  name: string;
  email: string;
  role: string;
  assignedModules: string[];
  rolePermissionId?: string;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function ModuleBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex rounded-full bg-zinc-600/80 px-2.5 py-0.5 text-xs font-medium text-white">
      {label}
    </span>
  );
}

type EmployeeTableProps = {
  search?: string;
  onEditEmployee?: (employee: Employee) => void;
};

export default function EmployeeTable({ search = "", onEditEmployee }: EmployeeTableProps) {
  const [pagination, setPagination] = useState<PaginationData>({
    page: 1,
    pageSize: 10,
    totalCount: 0,
  });

  const { data: usersData, isLoading: isUsersLoading, isError: isUsersError } =
    useGetAllUserQuery(pagination.page);

  const { data: rolePermissionData, isLoading: isPermissionsLoading } =
    useGetRolePermissionQuery({
      page: 1,
      limit: 100,
    });

  const rolePermissions = rolePermissionData?.data ?? [];

  const employees: Employee[] = useMemo(() => {
    let users = (usersData?.data ?? []).filter((user: { role?: string }) =>
      isEmployeeRole(user.role)
    );

    if (search.trim()) {
      const s = search.toLowerCase();
      users = users.filter((user: any) =>
        String(user.fullName || "").toLowerCase().includes(s) ||
        String(user.email || "").toLowerCase().includes(s) ||
        String(user.role || "").toLowerCase().includes(s)
      );
    }

    return users.map((user: { _id: string; fullName?: string; email?: string; role?: string; permissions?: any }) => {
      const rolePermission = findRolePermissionByRole(rolePermissions, user.role ?? "");
      let permissions = rolePermission?.permission ?? [];

      if (permissions.length === 0 && user.permissions) {
        const rawArray = Array.isArray(user.permissions) ? user.permissions : [user.permissions];
        const parsed: string[] = [];
        rawArray.forEach((item: any) => {
          if (typeof item === "string") {
            if (item.includes("permission:")) {
              const match = item.match(/permission\s*:\s*\[([^\]]+)\]/);
              if (match && match[1]) {
                const parts = match[1].split(",");
                parts.forEach((p) => {
                  const clean = p.replace(/['"\s]/g, "");
                  if (clean) parsed.push(clean);
                });
              }
            } else {
              parsed.push(item);
            }
          } else if (item && typeof item === "object") {
            const perms = item.permission || item.permissions || [];
            if (Array.isArray(perms)) {
              perms.forEach((p: any) => parsed.push(String(p)));
            }
          }
        });
        permissions = parsed;
      }

      return {
        id: user._id,
        name: user.fullName ?? "",
        email: user.email ?? "",
        role: String(user.role ?? "").toLowerCase(),
        assignedModules: permissions,
        rolePermissionId: rolePermission?._id,
      };
    });
  }, [usersData?.data, rolePermissions]);

  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalCount: employees.length,
    }));
  }, [employees.length]);

  const isLoading = isUsersLoading || isPermissionsLoading;

  if (isLoading) {
    return (
      <Card className="overflow-hidden rounded-3xl border-2 border-emerald-900/50 bg-card py-4 px-6 shadow-none space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full bg-emerald-900/10" />
        ))}
      </Card>
    );
  }

  if (isUsersError) {
    return (
      <Card className="rounded-3xl border-2 border-emerald-900/50 bg-card p-8 text-center text-zinc-400">
        Failed to load employees.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-3xl border-2 border-emerald-900/50 bg-card py-0 shadow-none">
      <Table>
        <TableHeader>
          <TableRow className="border-emerald-800/50 bg-emerald-900/40 hover:bg-emerald-900/40">
            <TableHead className="text-zinc-300 font-medium">Employee ID</TableHead>
            <TableHead className="text-zinc-300 font-medium">Name</TableHead>
            <TableHead className="text-zinc-300 font-medium">Email</TableHead>
            <TableHead className="text-zinc-300 font-medium">Role</TableHead>
            <TableHead className="text-zinc-300 font-medium">Assigned Modules</TableHead>
            <TableHead className="text-zinc-300 font-medium text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {employees.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                No employees found.
              </TableCell>
            </TableRow>
          ) : (
            employees.map((employee, index) => (
              <TableRow
                key={employee.id}
                className={cn(
                  "border-emerald-800/30",
                  index % 2 === 0 ? "bg-emerald-950/20" : "bg-emerald-900/10",
                  "hover:bg-emerald-900/30"
                )}
              >
                <TableCell className="font-mono text-sm text-zinc-200">
                  {employee.id.slice(-8).toUpperCase()}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="size-8 rounded-full border border-emerald-800/50 bg-emerald-900/60">
                      <AvatarFallback className="rounded-full bg-emerald-800/60 text-sm font-medium text-white">
                        {getInitials(employee.name || "NA")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-white">{employee.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-zinc-300">{employee.email}</TableCell>
                <TableCell className="text-white">{formatRoleLabel(employee.role)}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {permissionsToLabels(employee.assignedModules).length > 0 ? (
                      permissionsToLabels(employee.assignedModules).map((mod) => (
                        <ModuleBadge key={mod} label={mod} />
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500">No permissions</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-zinc-400 hover:text-zinc-100 hover:bg-emerald-800/40"
                    aria-label="Edit employee"
                    onClick={() => onEditEmployee?.(employee)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-emerald-800/50 bg-emerald-900/20 px-4 py-3">
        <PageLimit
          pagination={pagination}
          onPaginationChange={setPagination}
          itemLabel="employees"
        />
      </div>
    </Card>
  );
}
