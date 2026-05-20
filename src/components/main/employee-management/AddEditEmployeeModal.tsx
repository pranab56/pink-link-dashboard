"use client";

import { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_OPTIONS } from "@/features/employee/employeeUtils";
import { useGetRolePermissionQuery } from "@/features/employee/employeeApi";
import { cn } from "@/lib/utils";

export type EmployeeFormValues = {
  name: string;
  email: string;
  role: string;
};

export type EmployeeModalInitialData = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type AddEditEmployeeModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "add" | "edit";
  initialData?: EmployeeModalInitialData | null;
  onSubmit: (data: EmployeeFormValues) => void | Promise<void>;
  isSubmitting?: boolean;
};

const defaultValues: EmployeeFormValues = {
  name: "",
  email: "",
  role: "",
};

export default function AddEditEmployeeModal({
  open,
  onOpenChange,
  mode,
  initialData,
  onSubmit,
  isSubmitting = false,
}: AddEditEmployeeModalProps) {
  const isEdit = mode === "edit";

  const { data: listData } = useGetRolePermissionQuery({ page: 1, limit: 100 });
  const rolePermissions = listData?.data ?? [];

  const dynamicRoles = useMemo(() => {
    const seen = new Set();
    const list: { value: string; label: string }[] = [];

    rolePermissions.forEach((item: any) => {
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

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      if (isEdit && initialData) {
        reset({
          name: initialData.name,
          email: initialData.email,
          role: initialData.role,
        });
      } else {
        reset(defaultValues);
      }
    }
  }, [open, isEdit, initialData, reset]);

  const inputClassName =
    "border-emerald-800/60 bg-emerald-900/40 text-white placeholder:text-zinc-500 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg border-emerald-900/50 bg-emerald-950/95 text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            {isEdit ? "Edit Employee" : "Add New Employee"}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isEdit
              ? "Name and email cannot be changed. Use Manage Permissions to update module access."
              : "Add a new employee with name, email, and role. Assign permissions from Manage Permissions."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-zinc-300">
              Employee Name
            </Label>
            <Input
              id="name"
              placeholder="Enter employee name"
              readOnly={isEdit}
              className={cn(inputClassName, isEdit && "opacity-60 cursor-not-allowed")}
              {...register("name", { required: !isEdit ? "Name is required" : false })}
            />
            {errors.name && (
              <p className="text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-zinc-300">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="e.g., demo@gmail.com"
              readOnly={isEdit}
              className={cn(inputClassName, isEdit && "opacity-60 cursor-not-allowed")}
              {...register("email", {
                required: !isEdit ? "Email is required" : false,
                pattern: !isEdit
                  ? {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email",
                    }
                  : undefined,
              })}
            />
            {errors.email && (
              <p className="text-xs text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-zinc-300">Role</Label>
            <Controller
              name="role"
              control={control}
              rules={{ required: "Role is required" }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger
                    className="w-full border-emerald-800/60 bg-emerald-900/40 text-white [&_svg]:text-zinc-400"
                  >
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent className="border-emerald-800/60 bg-emerald-950">
                    {dynamicRoles.map((role: any) => (
                      <SelectItem
                        key={role.value}
                        value={role.value}
                        className="text-zinc-200 focus:bg-emerald-800/50 focus:text-zinc-100"
                      >
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.role && (
              <p className="text-xs text-red-400">{errors.role.message}</p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-4">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-600 text-zinc-200 hover:bg-zinc-800"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-600 text-white hover:bg-emerald-500"
            >
              {isSubmitting ? "Saving..." : isEdit ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
