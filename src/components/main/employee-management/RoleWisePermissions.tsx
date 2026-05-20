"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import SmallPageInfo from "@/components/common/smallPageInfo/smallPageInfo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAddPermissionByRoleMutation,
  useGetRolePermissionQuery,
  useGetSingleRolePermissionQuery,
} from "@/features/employee/employeeApi";
import {
  PERMISSION_OPTIONS,
  ROLE_OPTIONS,
  apiPermissionsToLabels,
  labelsToApiPermissions,
} from "@/features/employee/employeeUtils";
import toast from "react-hot-toast";

export default function RoleWisePermissions() {
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [selectedRolePermissionId, setSelectedRolePermissionId] = useState<string | null>(
    null
  );

  // Create role states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRolePermissions, setNewRolePermissions] = useState<string[]>([]);

  const { data: listData, isLoading: isListLoading } = useGetRolePermissionQuery({
    page: 1,
    limit: 100,
  });

  const { data: singleData, isLoading: isSingleLoading } = useGetSingleRolePermissionQuery(
    selectedRolePermissionId ?? "",
    { skip: !selectedRolePermissionId }
  );

  const [addPermissionByRole, { isLoading: isSaving }] = useAddPermissionByRoleMutation();

  const rolePermissions = listData?.data ?? [];

  const availableRoles = useMemo(() => {
    const seen = new Set();
    const list: { value: string; label: string }[] = [];
    
    rolePermissions.forEach((item: { role: string }) => {
      const val = String(item.role).toLowerCase();
      if (!seen.has(val)) {
        seen.add(val);
        const option = ROLE_OPTIONS.find((r) => r.value === val);
        list.push({
          value: val,
          label: option?.label ?? val.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        });
      }
    });

    return list;
  }, [rolePermissions]);

  useEffect(() => {
    if (rolePermissions.length > 0 && !selectedRole) {
      setSelectedRole(String(rolePermissions[0].role).toLowerCase());
    }
  }, [rolePermissions, selectedRole]);

  useEffect(() => {
    if (!selectedRole) return;
    const match = rolePermissions.find(
      (item: { role: string }) => String(item.role).toLowerCase() === selectedRole
    );
    if (match) {
      setSelectedRolePermissionId(match._id);
      setSelectedPermissions(apiPermissionsToLabels(match.permission ?? []));
    } else {
      setSelectedRolePermissionId(null);
      setSelectedPermissions([]);
    }
  }, [selectedRole, rolePermissions]);

  useEffect(() => {
    if (singleData?.data?.permission) {
      setSelectedPermissions(apiPermissionsToLabels(singleData.data.permission));
    }
  }, [singleData]);

  const toggleModule = (label: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(label) ? prev.filter((m) => m !== label) : [...prev, label]
    );
  };

  const grantAll = () => {
    setSelectedPermissions(PERMISSION_OPTIONS.map((p) => p.label));
  };

  const revokeAll = () => {
    setSelectedPermissions([]);
  };

  const saveChanges = async () => {
    try {
      const res = await addPermissionByRole({
        role: selectedRole,
        permission: labelsToApiPermissions(selectedPermissions),
      }).unwrap();
      toast.success(res.message || "Permissions saved successfully");
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message || "Failed to save permissions");
    }
  };

  const isLoading = isListLoading || isSingleLoading;

  const handleCreateRole = async () => {
    if (!newRoleName.trim()) {
      toast.error("Role Name is required");
      return;
    }
    if (newRolePermissions.length === 0) {
      toast.error("Please select at least one permission");
      return;
    }

    try {
      // Normalize role name: e.g. "Support Manager" -> "support_manager"
      const formattedRoleName = newRoleName.trim().toLowerCase().replace(/\s+/g, "_");
      
      const res = await addPermissionByRole({
        role: formattedRoleName,
        permission: newRolePermissions,
      }).unwrap();

      toast.success(res?.message || "Role and permissions created successfully");
      setIsModalOpen(false);
      setNewRoleName("");
      setNewRolePermissions([]);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.data?.message || "Failed to create role and permissions");
    }
  };

  return (
    <div className="space-y-4">
      <Link
        href="/dashboard/employee"
        className="inline-flex items-center gap-1 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <ChevronLeft className="size-4" />
        Back to Employees
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <SmallPageInfo
          title="Role & Permission Editor"
          description="Configure module access permissions for different roles"
        />
        <div className="flex flex-wrap items-center gap-4">
          <Button
            variant="outline"
            className="gap-2 border-emerald-700 text-white hover:bg-emerald-900/50 hover:text-white"
            onClick={grantAll}
            disabled={isSaving}
          >
            Grant All Permissions
          </Button>
          <Button
            variant="outline"
            className="gap-2 border-emerald-700 text-white hover:bg-emerald-900/50 hover:text-white"
            onClick={revokeAll}
            disabled={isSaving}
          >
            Revoke All Permissions
          </Button>
          <Button
            className="gap-2 bg-emerald-700 text-white hover:bg-emerald-600 border border-emerald-800"
            onClick={() => setIsModalOpen(true)}
            disabled={isSaving}
          >
            Create Role & Permission
          </Button>
          <Button
            className="gap-2 bg-emerald-600 text-white hover:bg-emerald-500"
            onClick={saveChanges}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-emerald-900/50 bg-emerald-950/30 p-4">
        <p className="mb-3 text-sm font-medium text-zinc-300">Select Role</p>
        {isLoading ? (
          <Skeleton className="h-10 w-full bg-emerald-900/20" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {availableRoles.map((role) => (
              <Button
                key={role.value}
                variant="outline"
                className={cn(
                  "border-emerald-800 text-zinc-200",
                  selectedRole === role.value
                    ? "border-emerald-700 bg-emerald-800 text-white hover:bg-emerald-700 hover:text-white"
                    : "bg-background hover:bg-emerald-900/50 hover:text-white"
                )}
                onClick={() => setSelectedRole(role.value)}
              >
                {role.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border-2 border-emerald-900/50 bg-emerald-950/30">
        <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-emerald-800/50 bg-emerald-900/40 px-4 py-3">
          <span className="text-sm font-medium text-zinc-300">Module</span>
          <span className="w-[180px] text-right text-sm font-medium text-zinc-300">
            Permission
          </span>
        </div>
        <div className="divide-y divide-emerald-800/30">
          {PERMISSION_OPTIONS.map((module) => (
            <div
              key={module.value}
              className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3"
            >
              <span className="text-sm text-zinc-200">{module.label}</span>
              <div className="flex w-[180px] justify-end">
                <Checkbox
                  checked={selectedPermissions.includes(module.label)}
                  onCheckedChange={() => toggleModule(module.label)}
                  disabled={isSaving}
                  className="border-emerald-600 data-[state=checked]:border-emerald-500 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Role & Permission Dialog Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-lg border-emerald-900/50 bg-emerald-950/95 text-zinc-100">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-white">
              Create Role & Permission
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Create a custom role and assign initial sidebar module permissions.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {/* Role Name */}
            <div className="space-y-2">
              <Label htmlFor="newRoleName" className="text-sm font-medium text-zinc-300">
                Role Name
              </Label>
              <Input
                id="newRoleName"
                placeholder="e.g., support_manager"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500"
              />
            </div>

            {/* Sidebar Pages Checkboxes */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-zinc-300 block mb-2">
                Sidebar Permissions
              </Label>
              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl border border-emerald-900/40 bg-emerald-950/50 max-h-48 overflow-y-auto">
                {PERMISSION_OPTIONS.map((module) => {
                  const isChecked = newRolePermissions.includes(module.value);
                  return (
                    <div key={module.value} className="flex items-center gap-2">
                      <Checkbox
                        id={`modal-perm-${module.value}`}
                        checked={isChecked}
                        onCheckedChange={() => {
                          setNewRolePermissions((prev) =>
                            isChecked
                              ? prev.filter((val) => val !== module.value)
                              : [...prev, module.value]
                          );
                        }}
                        className="border-emerald-600 data-[state=checked]:border-emerald-500 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-white"
                      />
                      <Label
                        htmlFor={`modal-perm-${module.value}`}
                        className="text-sm font-medium text-zinc-300 cursor-pointer"
                      >
                        {module.label}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-4 mt-2">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600 text-zinc-200 hover:bg-zinc-800"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleCreateRole}
              disabled={isSaving}
              className="bg-emerald-600 text-white hover:bg-emerald-500"
            >
              {isSaving ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
