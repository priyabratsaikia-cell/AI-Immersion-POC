'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import ReportCard from '@/components/shared/ReportCard'
import {
  Users,
  TrendingUp,
  BookOpen,
  Calendar,
  AlertTriangle,
  UserCheck
} from 'lucide-react'
import { getEmployeeData, getCustomerData, getInventoryData } from '@/lib/data'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export default function HRDashboard() {
  const [employeeData, setEmployeeData] = useState<any>(null)
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)

  useEffect(() => {
    setEmployeeData(getEmployeeData())
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
  }, [])

  if (!employeeData || !customerData || !inventoryData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const trainingGaps = employeeData.metrics.trainingGaps
  const totalTrainingGaps = Object.values(trainingGaps).reduce((sum: number, val: any) => sum + val, 0)

  const turnoverByRoleData = Object.entries(employeeData.metrics.turnoverByRole).map(([role, rate]) => ({
    role,
    rate: rate as number
  }))

  const turnoverByRegionData = Object.entries(employeeData.metrics.turnoverByRegion).map(([region, rate]) => ({
    region,
    rate: rate as number
  }))

  const turnoverByStoreData = Object.entries(employeeData.metrics.turnoverByStore).map(([store, rate]) => ({
    store,
    rate: rate as number
  }))

  const highStressEmployees = employeeData.employees.filter((emp: any) => emp.stressLevel === 'High')
  const employeesWithTrainingGaps = employeeData.employees.filter((emp: any) => 
    !emp.trainingCompleted.newSystem || !emp.trainingCompleted.customerService || !emp.trainingCompleted.inventoryManagement
  )

  const storesWithStockIssues = inventoryData.inventory
    .filter((item: any) => item.status === 'out_of_stock' || item.status === 'critical')
    .length

  const alerts = [
    {
      type: 'critical' as const,
      title: 'Training Gaps for New Systems',
      message: `${trainingGaps.newSystem} employees have not completed new system training. This may impact customer experience.`
    },
    {
      type: 'warning' as const,
      title: 'Customer Complaints Linked to Staff Shortages',
      message: `${employeeData.metrics.customerComplaintsLinkedToStaff} customer complaints are linked to staff-related issues, particularly in high-stress stores.`
    },
    {
      type: 'warning' as const,
      title: 'High Turnover in Sales Associate Role',
      message: `Sales Associate role shows ${employeeData.metrics.turnoverByRole['Sales Associate']}% turnover rate, significantly above target.`
    }
  ]

  const reports = [
    {
      title: 'Training Gaps Impacting CX',
      items: [
        `New System Training: ${trainingGaps.newSystem} employees incomplete`,
        `Customer Service Training: ${trainingGaps.customerService} employees incomplete`,
        `Inventory Management: ${trainingGaps.inventoryManagement} employees incomplete`,
        `Total gaps: ${totalTrainingGaps} across all training modules`
      ]
    },
    {
      title: 'Attrition vs Operational Complexity',
      items: [
        `Overall turnover: ${employeeData.metrics.turnoverRate}% (↑ ${(employeeData.metrics.turnoverRate - employeeData.metrics.previousQuarterTurnoverRate).toFixed(1)}%)`,
        `High-stress employees: ${employeeData.metrics.highStressEmployees}`,
        `Average schedule predictability: ${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%`,
        `Stores with operational issues: ${storesWithStockIssues > 0 ? 'Multiple' : 'None'}`
      ]
    },
    {
      title: 'Skill Demand Forecast',
      items: [
        'Sales Associate: High demand, high turnover - need 5 new hires',
        'Operations Manager: Stable, 1 position available',
        'Store Manager: Low turnover, strong retention',
        'Training priority: Focus on Sales Associate onboarding'
      ]
    },
    {
      title: 'Employee Stress vs Customer Experience',
      items: [
        `Correlation: ${(employeeData.metrics.employeeStressVsCXCorrelation * 100).toFixed(0)}%`,
        `High-stress employees: ${highStressEmployees.length}`,
        `Customer complaints linked to staff: ${employeeData.metrics.customerComplaintsLinkedToStaff}`,
        'Recommendation: Improve schedule predictability and reduce workload'
      ]
    }
  ]

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">HR Manager Dashboard</h1>
        <p className="text-gray-600">Employee analytics and workforce management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Employee Turnover Rate"
          value={`${employeeData.metrics.turnoverRate}%`}
          change={`+${(employeeData.metrics.turnoverRate - employeeData.metrics.previousQuarterTurnoverRate).toFixed(1)}%`}
          trend="down"
          icon={TrendingUp}
          iconColor="text-red-600"
        />
        <KPICard
          title="Training Completion"
          value={`${((1 - totalTrainingGaps / (employeeData.metrics.totalEmployees * 3)) * 100).toFixed(0)}%`}
          change={`${totalTrainingGaps} gaps`}
          trend="neutral"
          icon={BookOpen}
          iconColor="text-blue-600"
        />
        <KPICard
          title="Schedule Predictability"
          value={`${(employeeData.metrics.averageSchedulePredictability * 100).toFixed(0)}%`}
          icon={Calendar}
          iconColor="text-green-600"
        />
        <KPICard
          title="High-Stress Employees"
          value={employeeData.metrics.highStressEmployees}
          icon={AlertTriangle}
          iconColor="text-orange-600"
        />
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Employee Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Store/Region</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Training</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Stress Level</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Complaints</th>
              </tr>
            </thead>
            <tbody>
              {employeeData.employees.map((employee: any) => {
                const trainingComplete = employee.trainingCompleted.newSystem && 
                  employee.trainingCompleted.customerService && 
                  employee.trainingCompleted.inventoryManagement
                return (
                  <tr key={employee.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium">{employee.name}</td>
                    <td className="py-3 px-4 text-sm">{employee.role}</td>
                    <td className="py-3 px-4 text-sm">{employee.store} ({employee.region})</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {employee.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {trainingComplete ? (
                        <UserCheck className="w-5 h-5 text-green-600" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-orange-600" />
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        employee.stressLevel === 'High' ? 'bg-red-100 text-red-800' :
                        employee.stressLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {employee.stressLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{employee.customerComplaints || 0}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Role</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByRoleData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="role" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="rate" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Region</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByRegionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="region" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="rate" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnover by Store</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={turnoverByStoreData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="store" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="rate" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Training Completion Status</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-700">New System</span>
                <span className="text-sm font-medium text-gray-900">
                  {employeeData.metrics.totalEmployees - trainingGaps.newSystem}/{employeeData.metrics.totalEmployees}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.newSystem) / employeeData.metrics.totalEmployees) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-700">Customer Service</span>
                <span className="text-sm font-medium text-gray-900">
                  {employeeData.metrics.totalEmployees - trainingGaps.customerService}/{employeeData.metrics.totalEmployees}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full"
                  style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.customerService) / employeeData.metrics.totalEmployees) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-700">Inventory Management</span>
                <span className="text-sm font-medium text-gray-900">
                  {employeeData.metrics.totalEmployees - trainingGaps.inventoryManagement}/{employeeData.metrics.totalEmployees}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full"
                  style={{ width: `${((employeeData.metrics.totalEmployees - trainingGaps.inventoryManagement) / employeeData.metrics.totalEmployees) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">HR Alerts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <AlertCard key={index} {...alert} />
          ))}
        </div>
      </div>

      {/* Reports */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">HR Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report, index) => (
            <ReportCard key={index} {...report} />
          ))}
        </div>
      </div>
    </div>
  )
}

