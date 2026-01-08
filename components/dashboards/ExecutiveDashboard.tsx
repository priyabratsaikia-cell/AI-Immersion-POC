'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import ReportCard from '@/components/shared/ReportCard'
import {
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  DollarSign,
  AlertTriangle
} from 'lucide-react'
import { getCustomerData, getInventoryData, getEmployeeData } from '@/lib/data'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function ExecutiveDashboard() {
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [employeeData, setEmployeeData] = useState<any>(null)

  useEffect(() => {
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
    setEmployeeData(getEmployeeData())
  }, [])

  if (!customerData || !inventoryData || !employeeData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const conversionChange = customerData.metrics.conversionTrend === 'down' 
    ? `-${((customerData.metrics.previousWeekConversionRate - customerData.metrics.overallConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`
    : `+${((customerData.metrics.overallConversionRate - customerData.metrics.previousWeekConversionRate) / customerData.metrics.previousWeekConversionRate * 100).toFixed(1)}%`

  const turnoverChange = employeeData.metrics.turnoverTrend === 'up'
    ? `+${(employeeData.metrics.turnoverRate - employeeData.metrics.previousQuarterTurnoverRate).toFixed(1)}%`
    : `-${(employeeData.metrics.previousQuarterTurnoverRate - employeeData.metrics.turnoverRate).toFixed(1)}%`

  const conversionTrendData = [
    { week: 'Week 1', rate: 3.8 },
    { week: 'Week 2', rate: 3.6 },
    { week: 'Week 3', rate: 3.4 },
    { week: 'Week 4', rate: 3.2 }
  ]

  const loyaltyData = [
    { month: 'Oct', rate: 38.5 },
    { month: 'Nov', rate: 40.2 },
    { month: 'Dec', rate: 41.8 },
    { month: 'Jan', rate: 42.3 }
  ]

  const alerts = [
    {
      type: 'critical' as const,
      title: 'Conversion Rate Drop',
      message: `Conversion rate dropped ${conversionChange} week-over-week. Immediate attention required.`
    },
    {
      type: 'critical' as const,
      title: 'High-Demand Items at Risk',
      message: `${inventoryData.metrics.stockoutRiskItems} high-demand items at risk of stockout, including Christmas trees and Smart Watches.`
    },
    {
      type: 'warning' as const,
      title: 'Return Rates Spike',
      message: `Return rates increased to ${customerData.metrics.returnRate}% in key categories, particularly Fashion (12.3%).`
    },
    {
      type: 'critical' as const,
      title: 'Employee Turnover Spike',
      message: `Turnover rate increased ${turnoverChange} in key regions, particularly in Sales Associate roles (25%).`
    }
  ]

  const reports = [
    {
      title: 'Top 5 Revenue Risks This Week',
      items: [
        `Stockout risk: $${inventoryData.metrics.revenueAtRiskStockouts.toLocaleString()} at risk`,
        `Return impact: $${inventoryData.metrics.revenueAtRiskReturns.toLocaleString()} in returns`,
        'Conversion decline: 15.8% drop week-over-week',
        'Employee turnover: 50% increase in Mall Location',
        'Inventory data staleness: 2 items with >24hr stale data'
      ]
    },
    {
      title: 'Top 3 Customer Friction Drivers',
      items: [
        `Cart abandonment: ${customerData.metrics.cartAbandonmentRate}% abandonment rate`,
        `Browsing vs buying gap: ${customerData.metrics.browsingVsBuyingGap}% gap`,
        `Return rate: ${customerData.metrics.returnRate}% overall return rate`
      ]
    },
    {
      title: 'Inventory Mismatch Heatmap',
      items: [
        `${inventoryData.metrics.totalStockouts} items out of stock`,
        `${inventoryData.metrics.totalOverstock} items overstocked`,
        `${inventoryData.metrics.totalLowStock} items low stock`,
        `Inventory health score: ${inventoryData.metrics.inventoryHealthScore}/100`
      ]
    },
    {
      title: 'Employee Stress vs Customer Experience Correlation',
      items: [
        `Correlation coefficient: ${(employeeData.metrics.employeeStressVsCXCorrelation * 100).toFixed(0)}%`,
        `${employeeData.metrics.highStressEmployees} high-stress employees identified`,
        `${employeeData.metrics.customerComplaintsLinkedToStaff} customer complaints linked to staff issues`,
        'Strong correlation between employee stress and customer complaints'
      ]
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">C-Level Executive Dashboard</h1>
        <p className="text-gray-600">Strategic visibility and risk management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <KPICard
          title="Overall Conversion Rate"
          value={`${customerData.metrics.overallConversionRate}%`}
          change={conversionChange}
          trend={customerData.metrics.conversionTrend === 'down' ? 'down' : 'up'}
          icon={TrendingDown}
          iconColor="text-red-600"
        />
        <KPICard
          title="Repeat Purchase Rate"
          value={`${customerData.metrics.repeatPurchaseRate}%`}
          change="+3.8%"
          trend="up"
          icon={TrendingUp}
          iconColor="text-green-600"
        />
        <KPICard
          title="Inventory Health"
          value={`${inventoryData.metrics.inventoryHealthScore}/100`}
          change="-5 points"
          trend="down"
          icon={Package}
          iconColor="text-orange-600"
        />
        <KPICard
          title="Employee Turnover"
          value={`${employeeData.metrics.turnoverRate}%`}
          change={turnoverChange}
          trend={employeeData.metrics.turnoverTrend === 'up' ? 'down' : 'up'}
          icon={Users}
          iconColor="text-purple-600"
        />
        <KPICard
          title="Revenue at Risk"
          value={`$${(inventoryData.metrics.revenueAtRiskStockouts + inventoryData.metrics.revenueAtRiskReturns).toLocaleString()}`}
          icon={DollarSign}
          iconColor="text-red-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={conversionTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="rate" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Loyalty Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={loyaltyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="rate" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Critical Alerts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <AlertCard key={index} {...alert} />
          ))}
        </div>
      </div>

      {/* Reports */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Strategic Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report, index) => (
            <ReportCard key={index} {...report} />
          ))}
        </div>
      </div>
    </div>
  )
}

