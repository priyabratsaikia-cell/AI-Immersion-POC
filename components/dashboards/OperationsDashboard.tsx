'use client'

import { useEffect, useState } from 'react'
import KPICard from '@/components/shared/KPICard'
import AlertCard from '@/components/shared/AlertCard'
import ReportCard from '@/components/shared/ReportCard'
import {
  Package,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react'
import { getInventoryData, getCustomerData } from '@/lib/data'

export default function OperationsDashboard() {
  const [inventoryData, setInventoryData] = useState<any>(null)
  const [customerData, setCustomerData] = useState<any>(null)

  useEffect(() => {
    setInventoryData(getInventoryData())
    setCustomerData(getCustomerData())
  }, [])

  if (!inventoryData || !customerData) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  const criticalItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'critical' || item.status === 'out_of_stock'
  )

  const lowStockItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'low_stock'
  )

  const overstockItems = inventoryData.inventory.filter((item: any) => 
    item.status === 'overstock'
  )

  const staleDataItems = inventoryData.inventory.filter((item: any) => 
    item.dataFreshnessHours > 24
  )

  const stockoutRiskItems = inventoryData.inventory
    .filter((item: any) => {
      const daysUntilStockout = item.currentStock / (item.salesVelocity7Days / 7)
      return daysUntilStockout < 7 && item.currentStock > 0
    })
    .sort((a: any, b: any) => {
      const daysA = a.currentStock / (a.salesVelocity7Days / 7)
      const daysB = b.currentStock / (b.salesVelocity7Days / 7)
      return daysA - daysB
    })

  const inventoryStatusData = [
    { name: 'Healthy', value: inventoryData.inventory.filter((i: any) => i.status === 'healthy').length },
    { name: 'Low Stock', value: lowStockItems.length },
    { name: 'Critical', value: criticalItems.length },
    { name: 'Overstock', value: overstockItems.length }
  ]

  const alerts = [
    {
      type: 'critical' as const,
      title: 'High-Demand Item Stockout Risk',
      message: `Christmas trees selling 3× faster; stockout predicted in 2 days. Current stock: ${inventoryData.inventory.find((i: any) => i.productName.includes('Christmas')).currentStock} units.`
    },
    {
      type: 'warning' as const,
      title: 'Overstock Risk in Slow-Moving SKUs',
      message: `${overstockItems.length} items at overstock risk, including Designer Handbag and Winter Jacket.`
    },
    {
      type: 'critical' as const,
      title: 'Stale Inventory Data',
      message: `${staleDataItems.length} items have data freshness > 24 hours. Last update may be inaccurate.`
    }
  ]

  const reports = [
    {
      title: 'Stockout Risk Forecast',
      items: stockoutRiskItems.slice(0, 5).map((item: any) => {
        const daysUntilStockout = Math.ceil(item.currentStock / (item.salesVelocity7Days / 7))
        return `${item.productName}: ${daysUntilStockout} days until stockout (${item.currentStock} units remaining)`
      })
    },
    {
      title: 'Overstock & Markdown Risk List',
      items: overstockItems.map((item: any) => 
        `${item.productName}: ${item.currentStock} units (max: ${item.maxThreshold}), sales velocity: ${item.salesVelocity7Days}/week`
      )
    },
    {
      title: 'Inventory vs Demand Mismatch',
      items: [
        `Total stockouts: ${inventoryData.metrics.totalStockouts}`,
        `Total overstock: ${inventoryData.metrics.totalOverstock}`,
        `Total low stock: ${inventoryData.metrics.totalLowStock}`,
        `Revenue at risk: $${inventoryData.metrics.revenueAtRiskStockouts.toLocaleString()}`
      ]
    },
    {
      title: 'Top SKUs Hurting Conversion Due to Availability',
      items: criticalItems.slice(0, 3).map((item: any) => 
        `${item.productName}: ${item.status === 'out_of_stock' ? 'Out of stock' : 'Critical stock'} - ${item.salesVelocity7Days} units/week demand`
      )
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Operations Manager Dashboard</h1>
        <p className="text-gray-600">Inventory and supply chain management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Critical Stock Items"
          value={criticalItems.length}
          icon={AlertTriangle}
          iconColor="text-red-600"
        />
        <KPICard
          title="Low Stock Items"
          value={lowStockItems.length}
          icon={Package}
          iconColor="text-orange-600"
        />
        <KPICard
          title="Overstock Items"
          value={overstockItems.length}
          icon={TrendingUp}
          iconColor="text-blue-600"
        />
        <KPICard
          title="Stale Data Items"
          value={staleDataItems.length}
          icon={Clock}
          iconColor="text-yellow-600"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Real-Time Inventory by SKU</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">SKU</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Stock</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Sales Velocity (7d)</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Lead Time</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Data Freshness</th>
              </tr>
            </thead>
            <tbody>
              {inventoryData.inventory.map((item: any) => {
                const statusColors = {
                  healthy: 'bg-green-100 text-green-800',
                  low_stock: 'bg-orange-100 text-orange-800',
                  critical: 'bg-red-100 text-red-800',
                  out_of_stock: 'bg-red-200 text-red-900',
                  overstock: 'bg-blue-100 text-blue-800'
                }
                return (
                  <tr key={item.sku} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-mono">{item.sku}</td>
                    <td className="py-3 px-4 text-sm font-medium">{item.productName}</td>
                    <td className="py-3 px-4 text-sm">{item.currentStock}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[item.status as keyof typeof statusColors]}`}>
                        {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">{item.salesVelocity7Days}/week</td>
                    <td className="py-3 px-4 text-sm">{item.leadTimeDays} days</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={item.dataFreshnessHours > 24 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                        {item.dataFreshnessHours.toFixed(1)}h
                      </span>
                    </td>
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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Inventory Status Distribution</h3>
          <div className="space-y-3">
            {inventoryStatusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{item.name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        index === 0 ? 'bg-green-500' :
                        index === 1 ? 'bg-orange-500' :
                        index === 2 ? 'bg-red-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${(item.value / inventoryData.inventory.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-8 text-right">{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Demand Spikes</h3>
          <div className="space-y-3">
            {inventoryData.inventory
              .filter((item: any) => item.demandSpike)
              .map((item: any) => (
                <div key={item.sku} className="border-l-4 border-red-500 pl-4 py-2">
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">
                    Sales velocity: {item.salesVelocity7Days} units/week (↑ {((item.salesVelocity7Days / (item.salesVelocity14Days / 2)) - 1) * 100}%)
                  </p>
                  <p className="text-sm text-red-600 font-medium">
                    Stock: {item.currentStock} units
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Operations Alerts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <AlertCard key={index} {...alert} />
          ))}
        </div>
      </div>

      {/* Reports */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Operations Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report, index) => (
            <ReportCard key={index} {...report} />
          ))}
        </div>
      </div>
    </div>
  )
}

