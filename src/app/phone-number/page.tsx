'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Phone,
  Plus,
  Search,
  MapPin,
  CheckCircle,
  XCircle,
  Globe,
  Hash,
  Copy,
  Trash2,
  Settings,
  X,
} from 'lucide-react';

interface PhoneNumber {
  id: string;
  number: string;
  country: string;
  countryCode: string;
  type: 'local' | 'toll-free' | 'mobile';
  status: 'active' | 'inactive' | 'pending';
  assignedTo?: string;
  purchaseDate: string;
  monthlyCost: number;
}

const mockPhoneNumbers: PhoneNumber[] = [
  {
    id: '1',
    number: '+1 (555) 123-4567',
    country: 'United States',
    countryCode: 'US',
    type: 'local',
    status: 'active',
    assignedTo: 'Customer Support Agent',
    purchaseDate: '2024-01-15',
    monthlyCost: 1.0,
  },
  {
    id: '2',
    number: '+1 (888) 234-5678',
    country: 'United States',
    countryCode: 'US',
    type: 'toll-free',
    status: 'active',
    assignedTo: 'Sales Agent',
    purchaseDate: '2024-02-01',
    monthlyCost: 2.0,
  },
  {
    id: '3',
    number: '+44 20 7123 4567',
    country: 'United Kingdom',
    countryCode: 'GB',
    type: 'local',
    status: 'active',
    purchaseDate: '2024-03-10',
    monthlyCost: 1.5,
  },
  {
    id: '4',
    number: '+66 2 123 4567',
    country: 'Thailand',
    countryCode: 'TH',
    type: 'local',
    status: 'inactive',
    purchaseDate: '2024-01-20',
    monthlyCost: 0.8,
  },
];

export default function PhoneNumberPage() {
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumber[]>(mockPhoneNumbers);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedType, setSelectedType] = useState<'local' | 'toll-free' | 'mobile'>('local');

  const filteredNumbers = phoneNumbers.filter(
    (phone) =>
      phone.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      phone.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      phone.assignedTo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'local':
        return 'bg-blue-100 text-blue-800';
      case 'toll-free':
        return 'bg-purple-100 text-purple-800';
      case 'mobile':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCopyNumber = (number: string) => {
    navigator.clipboard.writeText(number);
    // You can add a toast notification here
  };

  const handleDeleteNumber = (id: string) => {
    if (confirm('Are you sure you want to release this phone number?')) {
      setPhoneNumbers(phoneNumbers.filter((phone) => phone.id !== id));
    }
  };

  const totalMonthlyCost = phoneNumbers.reduce((sum, phone) => sum + phone.monthlyCost, 0);
  const activeCount = phoneNumbers.filter((phone) => phone.status === 'active').length;

  return (
    <DashboardLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Phone Numbers</h1>
            <p className="text-gray-500 mt-1">Manage your phone numbers and telephony settings</p>
          </div>
          <Button
            onClick={() => setShowPurchaseModal(true)}
            className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5 mr-2" />
            Purchase Number
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Total Numbers</p>
                  <p className="text-3xl font-bold text-gray-900">{phoneNumbers.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Hash className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Active</p>
                  <p className="text-3xl font-bold text-green-600">{activeCount}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Countries</p>
                  <p className="text-3xl font-bold text-purple-600">
                    {new Set(phoneNumbers.map((p) => p.country)).size}
                  </p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Globe className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Monthly Cost</p>
                  <p className="text-3xl font-bold text-pink-600">${totalMonthlyCost.toFixed(2)}</p>
                </div>
                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                  <Phone className="w-6 h-6 text-pink-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Search phone numbers, country, or assigned agent..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Phone Numbers List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Phone Numbers</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredNumbers.length === 0 ? (
              <div className="text-center py-12">
                <Phone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No phone numbers found</h3>
                <p className="text-gray-500 mb-6">
                  {searchQuery ? 'Try a different search term' : 'Purchase your first phone number to get started'}
                </p>
                {!searchQuery && (
                  <Button
                    onClick={() => setShowPurchaseModal(true)}
                    className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Purchase Number
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNumbers.map((phone) => (
                  <div
                    key={phone.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="text-xl font-semibold text-gray-900">{phone.number}</h3>
                          <Badge className={getStatusColor(phone.status)}>
                            {phone.status.charAt(0).toUpperCase() + phone.status.slice(1)}
                          </Badge>
                          <Badge className={getTypeColor(phone.type)}>
                            {phone.type.charAt(0).toUpperCase() + phone.type.slice(1)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center text-gray-600">
                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                            <span>
                              {phone.country} ({phone.countryCode})
                            </span>
                          </div>

                          {phone.assignedTo && (
                            <div className="flex items-center text-gray-600">
                              <Phone className="w-4 h-4 mr-2 text-gray-400" />
                              <span>Assigned to: {phone.assignedTo}</span>
                            </div>
                          )}

                          <div className="flex items-center text-gray-600">
                            <span className="font-medium">${phone.monthlyCost.toFixed(2)}/month</span>
                          </div>
                        </div>

                        <div className="mt-2 text-xs text-gray-500">
                          Purchased: {new Date(phone.purchaseDate).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyNumber(phone.number)}
                          className="hover:bg-gray-50"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="hover:bg-gray-50"
                        >
                          <Settings className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteNumber(phone.id)}
                          className="hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Purchase Phone Number Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Purchase Phone Number</h2>
              <button
                onClick={() => setShowPurchaseModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Country
                </label>
                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Choose a country...</option>
                  <option value="US">🇺🇸 United States</option>
                  <option value="GB">🇬🇧 United Kingdom</option>
                  <option value="TH">🇹🇭 Thailand</option>
                  <option value="JP">🇯🇵 Japan</option>
                  <option value="SG">🇸🇬 Singapore</option>
                  <option value="AU">🇦🇺 Australia</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number Type
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <button
                    onClick={() => setSelectedType('local')}
                    className={`p-4 border-2 rounded-xl transition-all ${
                      selectedType === 'local'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Phone className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-sm font-semibold">Local</div>
                    <div className="text-xs text-gray-500">$1.00/mo</div>
                  </button>

                  <button
                    onClick={() => setSelectedType('toll-free')}
                    className={`p-4 border-2 rounded-xl transition-all ${
                      selectedType === 'toll-free'
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Phone className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <div className="text-sm font-semibold">Toll-Free</div>
                    <div className="text-xs text-gray-500">$2.00/mo</div>
                  </button>

                  <button
                    onClick={() => setSelectedType('mobile')}
                    className={`p-4 border-2 rounded-xl transition-all ${
                      selectedType === 'mobile'
                        ? 'border-pink-500 bg-pink-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <Phone className="w-8 h-8 mx-auto mb-2 text-pink-600" />
                    <div className="text-sm font-semibold">Mobile</div>
                    <div className="text-xs text-gray-500">$1.50/mo</div>
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">What you get:</p>
                    <ul className="space-y-1 list-disc list-inside">
                      <li>Instant activation</li>
                      <li>Unlimited inbound calls</li>
                      <li>SMS capabilities (where available)</li>
                      <li>Easy integration with your agents</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowPurchaseModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"
                  disabled={!selectedCountry}
                >
                  Purchase Number
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
