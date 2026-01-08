'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import ReportCard from '@/components/shared/ReportCard'
import {
  ShoppingCart,
  TrendingDown,
  Users,
  Package,
  AlertCircle,
  Sparkles
} from 'lucide-react'
import { getCustomerData, getInventoryData } from '@/lib/data'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function MarketingDashboard() {
  const [customerData, setCustomerData] = useState<any>(null)
  const [inventoryData, setInventoryData] = useState<any>(null)

  useEffect(() => {
    setCustomerData(getCustomerData())
    setInventoryData(getInventoryData())
  }, [])

  if (!customerData || !inventoryData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const outOfStockItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'out_of_stock' || item.status === 'critical'
  )

  const discountSensitivityData = Object.entries(customerData.metrics.discountSensitivity).map(([key, value]) => ({
    name: key,
    value
  }))

  const returnReasonsData = Object.entries(customerData.metrics.returnReasons).map(([name, value]) => ({
    name,
    value
  }))

  const categoryReturnData = Object.entries(customerData.metrics.categoryReturnRates).map(([category, rate]) => ({
    category,
    rate
  }))

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const alerts = [
    {
      type: 'warning' as const,
      title: 'Campaign Driving Traffic to Out-of-Stock Items',
      message: `${outOfStockItems.length} items in campaigns are currently out of stock or critically low.`
    },
    {
      type: 'warning' as const,
      title: 'High Return Rates - Misleading Descriptions',
      message: `Fashion category shows ${customerData.metrics.categoryReturnRates.Fashion}% return rate, with "Not as described" being a top reason.`
    },
    {
      type: 'warning' as const,
      title: 'Conversion Drop After Content Changes',
      message: `Overall conversion dropped to ${customerData.metrics.overallConversionRate}%, potentially linked to recent content updates.`
    },
    {
      type: 'info' as const,
      title: 'Customer Segment Disengagement',
      message: `High discount sensitivity segment (${customerData.metrics.discountSensitivity.High}%) showing reduced engagement.`
    }
  ]

  const reports = [
    {
      title: 'Why Customers Abandon Carts',
      items: [
        `Overall abandonment rate: ${customerData.metrics.cartAbandonmentRate}%`,
        'Top reasons: Price concerns, shipping costs, checkout complexity',
        'Average cart value: $185.50',
        'Recovery opportunity: $2.3M in abandoned cart value'
      ]
    },
    {
      title: 'Products with High Interest but Low Conversion',
      items: [
        'Wireless Headphones: 45 views, 12 cart adds, 3 purchases',
        'Smart Watch: 38 views, 8 cart adds, 2 purchases',
        'Garden Tools Set: 22 views, 15 cart adds, 1 purchase',
        'Conversion gap: 12.5% browsing vs buying'
      ]
    },
    {
      title: 'Top Content Gaps Causing Returns',
      items: [
        `"Not as described": ${customerData.metrics.returnReasons['Not as described']}% of returns`,
        `Size mismatch: ${customerData.metrics.returnReasons['Size mismatch']}% of returns`,
        'Fashion category: 12.3% return rate',
        'Recommendation: Improve product descriptions and size guides'
      ]
    },
    {
      title: 'Personalization Opportunity by Segment',
      items: [
        `High discount sensitivity: ${customerData.metrics.discountSensitivity.High}% of customers`,
        `Medium sensitivity: ${customerData.metrics.discountSensitivity.Medium}% of customers`,
        `Low sensitivity: ${customerData.metrics.discountSensitivity.Low}% of customers`,
        'Opportunity: Segment-based pricing and promotions'
      ]
    }
  ]

  const actionItems = [
    {
      title: 'Pause Promotions on Low-Inventory Items',
      description: `${outOfStockItems.length} items need promotion pause`,
      icon: Package,
      priority: 'high'
    },
    {
      title: 'Generate Social Media Posts',
      description: 'Create engaging content for high-performing products',
      icon: Sparkles,
      priority: 'medium'
    },
    {
      title: 'Trigger Personalized Nudges',
      description: 'Send fit guidance and alternatives to at-risk customers',
      icon: Users,
      priority: 'high'
    },
    {
      title: 'Fix Product Descriptions',
      description: 'Update descriptions for Fashion category to reduce returns',
      icon: AlertCircle,
      priority: 'high'
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Marketing Manager Dashboard</h1>
        <p className="text-gray-600">Conversion optimization and customer engagement</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Cart Abandonment Rate"
          value={`${customerData.metrics.cartAbandonmentRate}%`}
          change="+2.3%"
          trend="down"
          icon={ShoppingCart}
          iconColor="text-red-600"
        />
        <KPICard
          title="Browsing vs Buying Gap"
          value={`${customerData.metrics.browsingVsBuyingGap}%`}
          change="+1.2%"
          trend="down"
          icon={TrendingDown}
          iconColor="text-orange-600"
        />
        <KPICard
          title="Return Rate"
          value={`${customerData.metrics.returnRate}%`}
          change="+0.8%"
          trend="down"
          icon={AlertCircle}
          iconColor="text-red-600"
        />
        <KPICard
          title="Out-of-Stock Campaign Items"
          value={outOfStockItems.length}
          icon={Package}
          iconColor="text-orange-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Discount Sensitivity by Segment</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={discountSensitivityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {discountSensitivityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Return Reasons</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={returnReasonsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Return Rates</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryReturnData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="rate" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Browsing vs Buying Analysis</h3>
          <div className="space-y-4">
            {customerData.customers.slice(0, 3).map((customer: any) => {
              const browsingCount = customer.browsingHistory?.length || 0
              const purchaseCount = customer.purchaseHistory?.length || 0
              return (
                <div key={customer.id} className="border-b pb-3">
                  <p className="font-medium text-gray-900">{customer.name}</p>
                  <div className="flex gap-4 mt-1 text-sm">
                    <span className="text-gray-600">Browsed: {browsingCount}</span>
                    <span className="text-gray-600">Purchased: {purchaseCount}</span>
                    <span className="text-orange-600">
                      Gap: {browsingCount > purchaseCount ? browsingCount - purchaseCount : 0}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Marketing Alerts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <AlertCard key={index} {...alert} />
          ))}
        </div>
      </div>

      {/* Action Items */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Action Items</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actionItems.map((item, index) => {
            const Icon = item.icon
            return (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-sm border ${
                  item.priority === 'high' ? 'border-red-200' : 'border-gray-200'
                } p-6`}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${
                    item.priority === 'high' ? 'bg-red-50' : 'bg-blue-50'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      item.priority === 'high' ? 'text-red-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    {item.priority === 'high' && (
                      <span className="inline-block mt-2 px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded">
                        High Priority
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Reports */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Marketing Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report, index) => (
            <ReportCard key={index} {...report} />
          ))}
        </div>
      </div>
    </div>
  )
}

