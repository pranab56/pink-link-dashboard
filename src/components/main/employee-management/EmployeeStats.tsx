import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGetAllUsersListQuery } from '@/features/users/usersApi'
import { useGetRolePermissionQuery } from '@/features/employee/employeeApi'
import { isEmployeeRole } from '@/features/employee/employeeUtils'
import { useMemo } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

function EmployeeStats() {
    const { data: usersResponse, isLoading: isUsersLoading } = useGetAllUsersListQuery(1000);
    const { data: rolesResponse, isLoading: isRolesLoading } = useGetRolePermissionQuery({ page: 1, limit: 100 });

    const stats = useMemo(() => {
        const users = usersResponse?.data ?? [];
        const roles = rolesResponse?.data ?? [];

        const employees = users.filter((u: any) => isEmployeeRole(u.role));
        const totalEmployees = employees.length;
        const superAdmins = employees.filter((u: any) => String(u.role).toLowerCase() === 'super_admin').length;
        const activeEmployees = employees.filter((u: any) => u.isActive !== false).length;
        const inactiveEmployees = employees.filter((u: any) => u.isActive === false).length;
        const roleCount = roles.length;

        return [
            { label: "Total Employees", value: String(totalEmployees) },
            { label: "Super Admin", value: String(superAdmins) },
            { label: "Active Employees", value: String(activeEmployees) },
            { label: "Inactive Employees", value: String(inactiveEmployees) },
            { label: "Roles", value: String(roleCount) },
        ];
    }, [usersResponse, rolesResponse]);

    if (isUsersLoading || isRolesLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                    <Card key={i} className="rounded-2xl border-2 bg-card px-2 py-4 shadow-none">
                        <CardHeader>
                            <Skeleton className="h-4 w-24 bg-emerald-900/20" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-12 bg-emerald-900/20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {stats.map((stat) => (
                <Card key={stat.label} className="rounded-2xl border-2 bg-card px-2 py-4 shadow-none">
                    <CardHeader>
                        <CardTitle className="text-sm text-sidebar-foreground">{stat.label}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold tracking-tight text-white">{stat.value}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

export default EmployeeStats