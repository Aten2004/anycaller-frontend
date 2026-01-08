'use client';

import React, { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CheckCircle2, Phone, Globe, Hash, Loader2, AlertCircle } from 'lucide-react';
import { PhoneNumberInfo } from '@/types/agent';

interface PhoneNumberSelectorProps {
  value: string | null;
  onChange: (phoneNumberId: string | null) => void;
  agentType?: 'inbound' | 'outbound';
  userId: string; // Required to fetch user's phone numbers
}

export default function PhoneNumberSelector({ 
  value, 
  onChange, 
  agentType = 'inbound',
  userId 
}: PhoneNumberSelectorProps) {
  const [phoneNumbers, setPhoneNumbers] = useState<PhoneNumberInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      fetchPhoneNumbers();
    }
  }, [userId]);

  const fetchPhoneNumbers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch only active phone numbers for this user
      const response = await fetch(`/api/phones?userId=${userId}&isActive=true`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch phone numbers');
      }

      const data = await response.json();
      setPhoneNumbers(data.phoneNumbers || []);
    } catch (err) {
      console.error('Error fetching phone numbers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load phone numbers');
    } finally {
      setLoading(false);
    }
  };

  const getPhoneTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'local':
        return 'bg-blue-100 text-blue-800';
      case 'toll-free':
        return 'bg-green-100 text-green-800';
      case 'international':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getFlagEmoji = (countryCode: string) => {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Label className="flex items-center">
          <Phone className="w-4 h-4 mr-2 text-indigo-600" />
          Phone Number Assignment
        </Label>
        <div className="flex items-center justify-center p-8 border-2 border-dashed border-gray-200 rounded-lg">
          <Loader2 className="w-6 h-6 animate-spin text-gray-400 mr-2" />
          <span className="text-sm text-muted-foreground">Loading phone numbers...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-3">
        <Label className="flex items-center">
          <Phone className="w-4 h-4 mr-2 text-indigo-600" />
          Phone Number Assignment
        </Label>
        <div className="flex items-center justify-center p-8 border-2 border-red-200 rounded-lg bg-red-50">
          <AlertCircle className="w-5 h-5 text-red-600 mr-2" />
          <span className="text-sm text-red-600">{error}</span>
        </div>
      </div>
    );
  }

  // Auto-show "None" option if no phone numbers (will auto-create on agent save)
  if (phoneNumbers.length === 0) {
    return (
      <div className="space-y-3">
        <Label className="flex items-center">
          <Phone className="w-4 h-4 mr-2 text-indigo-600" />
          Phone Number Assignment
          <span className="text-xs text-muted-foreground ml-2">(Optional - Default number will be assigned)</span>
        </Label>
        <div className="p-4 border-2 border-gray-200 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            A default phone number will be automatically assigned to your agent.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <Label className="flex items-center justify-between">
        <span className="flex items-center">
          <Phone className="w-4 h-4 mr-2 text-indigo-600" />
          Phone Number Assignment
          <span className="text-xs text-muted-foreground ml-2">(Optional)</span>
        </span>
        <span className="text-xs text-muted-foreground">
          {phoneNumbers.length} number{phoneNumbers.length !== 1 ? 's' : ''} available
        </span>
      </Label>

      <RadioGroup value={value || ''} onValueChange={(val) => onChange(val || null)}>
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {/* None option */}
          <div
            className={`relative flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
              !value ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
            }`}
            onClick={() => onChange(null)}
          >
            <RadioGroupItem value="" id="phone-none" />
            <Label htmlFor="phone-none" className="cursor-pointer flex-1">
              <div className="font-medium text-sm">No Phone Number</div>
              <div className="text-xs text-muted-foreground">
                Agent will not be assigned to a specific number
              </div>
            </Label>
            {!value && <CheckCircle2 className="w-5 h-5 text-indigo-600" />}
          </div>

          {/* Phone number options */}
          {phoneNumbers.map((phone) => (
            <div
              key={phone.id}
              className={`relative flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                value === phone.id
                  ? 'border-indigo-500 bg-indigo-50'
                  : phone.isAssigned
                  ? 'border-amber-200 bg-amber-50/50 hover:border-amber-300'
                  : 'border-gray-200 hover:border-indigo-300'
              }`}
              onClick={() => onChange(phone.id)}
            >
              <RadioGroupItem value={phone.id} id={`phone-${phone.id}`} className="mt-1" />
              <Label htmlFor={`phone-${phone.id}`} className="cursor-pointer flex-1">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getFlagEmoji(phone.countryCode)}</span>
                    <span className="font-medium text-sm">{phone.number}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getPhoneTypeColor(phone.type)} variant="secondary">
                      {phone.type}
                    </Badge>
                    {phone.isAssigned && (
                      <Badge variant="outline" className="text-xs border-amber-500 text-amber-700">
                        In Use
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                  <span className="flex items-center">
                    <Globe className="w-3 h-3 mr-1" />
                    {phone.country}
                  </span>
                  <span className="flex items-center">
                    <Hash className="w-3 h-3 mr-1" />
                    {phone.countryCode}
                  </span>
                </div>
                {phone.isAssigned && phone.assignedAgents && phone.assignedAgents.length > 0 && (
                  <div className="mt-2 text-xs text-amber-700 bg-amber-100 rounded px-2 py-1">
                    Currently assigned to: {phone.assignedAgents.map(a => a.name).join(', ')}
                  </div>
                )}
              </Label>
              {value === phone.id && <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-1" />}
            </div>
          ))}
        </div>
      </RadioGroup>

      <p className="text-xs text-muted-foreground bg-blue-50 border border-blue-200 rounded p-3">
        💡 <strong>Tip:</strong> {agentType === 'inbound' 
          ? 'Assign a phone number for incoming calls to be routed to this agent.'
          : 'Assign a phone number that will be used as the caller ID for outbound calls.'}
      </p>
    </div>
  );
}
