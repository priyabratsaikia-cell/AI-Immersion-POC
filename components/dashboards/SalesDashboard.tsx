'use client'

import { useState } from 'react'
import { Search, User, ShoppingBag, Package, Gift, Mail, Phone } from 'lucide-react'
import { findCustomerByEmail, findCustomerByPhone } from '@/lib/data'
import type { Customer } from '@/lib/data'

export default function SalesDashboard() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState<'email' | 'phone'>('email')
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [error, setError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = () => {
    setError('')
    setHasSearched(true)
    
    if (!searchQuery.trim()) {
      setError('Please enter an email or phone number')
      setCustomer(null)
      return
    }

    let foundCustomer: Customer | undefined

    if (searchType === 'email') {
      foundCustomer = findCustomerByEmail(searchQuery)
    } else {
      foundCustomer = findCustomerByPhone(searchQuery)
    }

    if (foundCustomer) {
      setCustomer(foundCustomer)
      setError('')
    } else {
      setCustomer(null)
      setError('Customer not found. Please check the email or phone number.')
    }
  }

  // Check if customer is eligible for discount based on online shopping frequency
  const isEligibleForDiscount = customer && (
    (customer.onlineShoppingFrequency === 0) || 
    (customer.shoppingMode === 'offline') ||
    (!customer.onlineShoppingFrequency && customer.channel === 'Store')
  )

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Sales Associate Dashboard</h1>
        <p className="text-gray-600">Customer service and support</p>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer Lookup</h2>
        
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search by {searchType === 'email' ? 'Email' : 'Phone'}
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                {searchType === 'email' ? (
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                ) : (
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                )}
                <input
                  type={searchType === 'email' ? 'email' : 'tel'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={searchType === 'email' ? 'customer@email.com' : '+1-555-0101'}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
              >
                <Search className="w-5 h-5" />
                Search
              </button>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={() => {
              setSearchType('email')
              setSearchQuery('')
              setCustomer(null)
              setError('')
              setHasSearched(false)
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              searchType === 'email'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Search by Email
          </button>
          <button
            onClick={() => {
              setSearchType('phone')
              setSearchQuery('')
              setCustomer(null)
              setError('')
              setHasSearched(false)
            }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              searchType === 'phone'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Search by Phone
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Customer Profile */}
      {customer && (
        <div className="space-y-6">
          {/* Discount Eligibility Banner - Shown at Top */}
          {isEligibleForDiscount && (
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white border-4 border-yellow-400">
              <div className="flex items-start gap-4">
                <div className="bg-white/20 p-3 rounded-lg">
                  <Gift className="w-12 h-12" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-2xl font-bold">🎯 DISCOUNT ELIGIBILITY</h3>
                    <span className="px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-sm font-bold">
                      ACTIVE
                    </span>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4 mb-3">
                    <p className="text-xl font-semibold mb-2">
                      Customer is eligible for <span className="text-yellow-300 text-2xl font-bold">50% DISCOUNT</span> on first online purchase!
                    </p>
                    <div className="space-y-1 text-sm opacity-95">
                      <p>• Shopping Mode: <span className="font-bold">{customer.shoppingMode || 'Offline'}</span></p>
                      <p>• Online Orders: <span className="font-bold">{customer.onlineShoppingFrequency || 0}</span></p>
                      <p>• Status: <span className="font-bold">Never shopped online - First-time online customer</span></p>
                    </div>
                  </div>
                  <div className="bg-white/20 rounded-lg p-3">
                    <p className="text-sm font-medium mb-1">💡 Action for Sales Associate:</p>
                    <p className="text-sm">
                      Inform the customer that they qualify for a <strong>50% discount</strong> on their first online order. 
                      This is a one-time offer to encourage online shopping adoption.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Banner if customer has shopped online */}
          {!isEligibleForDiscount && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <ShoppingBag className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    This customer has already shopped online ({customer.onlineShoppingFrequency || 0} times).
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    First-time discount offer is not available.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Customer Info Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {customer.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{customer.name}</h2>
                  <p className="text-gray-600">{customer.email}</p>
                  <p className="text-gray-600">{customer.phone}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  customer.loyaltyTier === 'Platinum' ? 'bg-purple-100 text-purple-800' :
                  customer.loyaltyTier === 'Gold' ? 'bg-yellow-100 text-yellow-800' :
                  customer.loyaltyTier === 'Silver' ? 'bg-gray-100 text-gray-800' :
                  'bg-orange-100 text-orange-800'
                }`}>
                  {customer.loyaltyTier} Member
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">${customer.totalSpent.toLocaleString()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{customer.totalOrders}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Last Purchase</p>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(customer.lastPurchaseDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Preferences</h3>
              <div className="flex flex-wrap gap-2">
                {customer.preferences.map((pref, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                  >
                    {pref}
                  </span>
                ))}
              </div>
            </div>

            {/* Shopping Mode Information */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm font-medium text-blue-900 mb-1">Shopping Mode</p>
                <p className="text-lg font-semibold text-blue-700 capitalize">
                  {customer.shoppingMode || customer.channel || 'Unknown'}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <p className="text-sm font-medium text-purple-900 mb-1">Online Shopping Frequency</p>
                <p className="text-lg font-semibold text-purple-700">
                  {customer.onlineShoppingFrequency !== undefined ? customer.onlineShoppingFrequency : 0} orders
                </p>
              </div>
            </div>
          </div>

          {/* Recent Browsing */}
          {customer.browsingHistory && customer.browsingHistory.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-6 h-6" />
                Recent Browsing & Purchase Intent
              </h3>
              <div className="space-y-3">
                {customer.browsingHistory.map((item, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{item.productName}</p>
                        <p className="text-sm text-gray-600">{item.category}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Viewed: {new Date(item.viewedAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {item.addedToCart && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">
                            In Cart
                          </span>
                        )}
                        {item.purchased && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                            Purchased
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cart Items */}
          {customer.cartItems && customer.cartItems.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6" />
                Current Cart Items
              </h3>
              <div className="space-y-3">
                {customer.cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between border border-gray-200 rounded-lg p-4"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      <p className="text-sm text-gray-600">
                        Added: {new Date(item.addedAt).toLocaleString()}
                      </p>
                    </div>
                    <p className="text-lg font-semibold text-gray-900">${item.price.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Purchase History */}
          {customer.purchaseHistory && customer.purchaseHistory.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6" />
                Purchase History
              </h3>
              <div className="space-y-3">
                {customer.purchaseHistory.map((order, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-medium text-gray-900">Order #{order.orderId}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(order.date).toLocaleDateString()} • {order.items} items
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-gray-900">${order.total.toFixed(2)}</p>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Returns */}
          {customer.returns && customer.returns.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Return History</h3>
              <div className="space-y-3">
                {customer.returns.map((returnItem, index) => (
                  <div
                    key={index}
                    className="border border-orange-200 bg-orange-50 rounded-lg p-4"
                  >
                    <p className="font-medium text-gray-900">{returnItem.productName}</p>
                    <p className="text-sm text-gray-600">Reason: {returnItem.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Returned: {new Date(returnItem.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {hasSearched && !customer && !error && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No customer found. Try a different search.</p>
        </div>
      )}
    </div>
  )
}

