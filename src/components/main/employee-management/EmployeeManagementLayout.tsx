"use client";

import SmallPageInfo from "@/components/common/smallPageInfo/smallPageInfo";
import EmployeeStats from "./EmployeeStats";
import EmployeeTable from "./EmployeeTable";
import AddEditEmployeeModal, {
  type EmployeeFormValues,
  type EmployeeModalInitialData,
} from "./AddEditEmployeeModal";
import { FilterSearch } from "@/components/common/filter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";
import type { Employee } from "./EmployeeTable";
import { useRouter } from "next/navigation";
import { useAddEmployeeMutation } from "@/features/employee/employeeApi";
import toast from "react-hot-toast";

function employeeToInitialData(employee: Employee): EmployeeModalInitialData {
  return {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    role: employee.role,
  };
}

function EmployeeManagementLayout() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const router = useRouter();

  const [addEmployee, { isLoading: isSubmitting }] = useAddEmployeeMutation();

  const handleAddEmployee = () => {
    setModalMode("add");
    setSelectedEmployee(null);
    setModalOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setModalMode("edit");
    setSelectedEmployee(employee);
    setModalOpen(true);
  };

  const handleModalSubmit = async (data: EmployeeFormValues) => {
    try {
      const res = await addEmployee({
        fullName: data.name,
        email: data.email,
        role: data.role,
      }).unwrap();

      toast.success(
        res.message ||
          (modalMode === "add" ? "Employee added successfully" : "Employee updated successfully")
      );
      setModalOpen(false);
    } catch (error: unknown) {
      const err = error as { data?: { message?: string } };
      toast.error(err?.data?.message || "Failed to save employee");
    }
  };

  const handleManagePermissions = () => {
    router.push("/dashboard/role-wise-persmissions");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <SmallPageInfo
          title="Employee Management"
          description="Manage and monitor all employees"
        />
        <div className="flex flex-row-reverse items-center gap-4">
          <Button
            variant="outline"
            className="gap-2 bg-[#1b4d3c] text-white hover:bg-[#1b4d3c]/90 hover:text-white"
            onClick={handleAddEmployee}
          >
            <Plus /> Add Employee
          </Button>
          <Button
            variant="outline"
            className="gap-2 bg-[#1b4d3c] text-white hover:bg-[#1b4d3c]/90 hover:text-white"
            onClick={handleManagePermissions}
          >
            <Shield /> Manage Permissions
          </Button>
        </div>
      </div>

      <EmployeeStats />
      <FilterSearch
        search={{
          placeholder: "Search by name, email, or role...",
          value: search,
          onChange: setSearch,
        }}
        className="rounded-2xl border-emerald-900/60 bg-emerald-950/50"
      />
      <EmployeeTable search={search} onEditEmployee={handleEditEmployee} />
      <AddEditEmployeeModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        mode={modalMode}
        initialData={selectedEmployee ? employeeToInitialData(selectedEmployee) : null}
        onSubmit={handleModalSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}

export default EmployeeManagementLayout;
