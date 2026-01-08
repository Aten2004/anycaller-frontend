'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import PhoneNumberSelector from '@/components/agent/PhoneNumberSelector';
import { configApi } from '@/lib/api-backend';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import {
  Bot,
  MessageSquare,
  Volume2,
  Thermometer,
  Wrench,
  Database,
  Sparkles,
  Globe,
  Clock,
  Cpu,
  Phone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// Voice options with descriptions
const VOICE_OPTIONS = [
  { value: 'alloy', label: 'Alloy', desc: 'Neutral and balanced' },
  { value: 'echo', label: 'Echo', desc: 'Clear and professional' },
  { value: 'fable', label: 'Fable', desc: 'Warm and expressive' },
  { value: 'onyx', label: 'Onyx', desc: 'Deep and authoritative' },
  { value: 'nova', label: 'Nova', desc: 'Friendly and energetic' },
  { value: 'shimmer', label: 'Shimmer', desc: 'Soft and gentle' },
];

const MODEL_OPTIONS = [
  { value: 'gpt-4', label: 'GPT-4', desc: 'Most capable, best for complex tasks' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', desc: 'Fast and efficient' },
];

function ConfigureAgentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();
  const agentType = searchParams?.get('type') || 'inbound';
  const template = searchParams?.get('template') || '';

  // State
  const [agentName, setAgentName] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('th');
  const [model, setModel] = useState('gpt-4');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [voice, setVoice] = useState('alloy');
  const [greeting, setGreeting] = useState('');
  const [temperature, setTemperature] = useState<'deterministic' | 'creative' | 'more-creative'>('creative');
  const [maxDuration, setMaxDuration] = useState('30');
  const [dataCollection, setDataCollection] = useState(true);
  const [phoneNumberId, setPhoneNumberId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [tools, setTools] = useState({
    endCall: true,
    detectLanguage: true,
    transferToHuman: true
  });

  // Character counters
  const promptChars = systemPrompt.length;
  const greetingChars = greeting.length;

  // Validation
  const isValid = agentName.trim() && systemPrompt.trim();

  const getTemperatureValue = (temp: string): number => {
    switch (temp) {
      case 'deterministic': return 0.5;
      case 'creative': return 0.8;
      case 'more-creative': return 1.0;
      default: return 0.8;
    }
  };

  const handleSaveAgent = async () => {
    if (!isValid) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      toast({
        title: 'Authentication Error',
        description: 'You must be logged in to create an agent',
        variant: 'destructive',
      });
      router.push('/login');
      return;
    }

    setIsSaving(true);
    try {
      const agentData = {
        userId: user.id,
        name: agentName,
        description: description || undefined,
        type: agentType,
        model: model,
        prompt: systemPrompt,
        voice: voice,
        temperature: getTemperatureValue(temperature),
        greeting: greeting || undefined,
        language: language,
        maxDuration: parseInt(maxDuration) || undefined,
        phoneNumberId: phoneNumberId || undefined,
        tools: {
          endCall: tools.endCall,
          detectLanguage: tools.detectLanguage,
          transferToHuman: tools.transferToHuman,
        },
        dataCollection: {
          enabled: dataCollection,
          types: [],
        },
      };

      const result = await configApi.create(agentData);

      toast({
        title: 'Success! 🎉',
        description: 'Agent configuration saved successfully',
      });

      router.push('/agent');
    } catch (error) {
      console.error('Error saving agent:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save agent configuration',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Configure Agent
              </h1>
              <p className="text-muted-foreground mt-2">
                Create and customize your AI agent with advanced settings
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-sm">
                <Phone className="w-3 h-3 mr-1" />
                {agentType}
              </Badge>
              {template && (
                <Badge variant="outline">{template.replace('-', ' ')}</Badge>
              )}
            </div>
          </div>
        </div>

        {/* 2 Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card className="border-2 hover:border-blue-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
                <CardTitle className="flex items-center text-lg">
                  <Bot className="w-5 h-5 mr-2 text-blue-600" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="agent-name" className="flex items-center">
                    Agent Name <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    id="agent-name"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    placeholder="e.g., Customer Support Agent"
                    className={!agentName && !isValid ? 'border-red-500' : ''}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of this agent"
                  />
                </div>

                <Separator />

                {/* Language Selection - Radio Buttons */}
                <div className="space-y-3">
                  <Label className="flex items-center">
                    <Globe className="w-4 h-4 mr-2 text-purple-600" />
                    Agent Language
                  </Label>
                  <RadioGroup value={language} onValueChange={setLanguage}>
                    <div className="grid grid-cols-2 gap-4">
                      <div className={`relative flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        language === 'th' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                      }`} onClick={() => setLanguage('th')}>
                        <RadioGroupItem value="th" id="lang-th" />
                        <Label htmlFor="lang-th" className="cursor-pointer flex-1">
                          <div className="font-medium">ไทย (Thai)</div>
                          <div className="text-xs text-muted-foreground">Default language</div>
                        </Label>
                        {language === 'th' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                      </div>
                      <div className={`relative flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        language === 'en' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                      }`} onClick={() => setLanguage('en')}>
                        <RadioGroupItem value="en" id="lang-en" />
                        <Label htmlFor="lang-en" className="cursor-pointer flex-1">
                          <div className="font-medium">English</div>
                          <div className="text-xs text-muted-foreground">International</div>
                        </Label>
                        {language === 'en' && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <Separator />

                {/* Model Selection */}
                <div className="space-y-3">
                  <Label className="flex items-center">
                    <Cpu className="w-4 h-4 mr-2 text-blue-600" />
                    AI Model
                  </Label>
                  <RadioGroup value={model} onValueChange={setModel}>
                    <div className="space-y-3">
                      {MODEL_OPTIONS.map((option) => (
                        <div
                          key={option.value}
                          className={`relative flex items-center space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            model === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                          }`}
                          onClick={() => setModel(option.value)}
                        >
                          <RadioGroupItem value={option.value} id={`model-${option.value}`} />
                          <Label htmlFor={`model-${option.value}`} className="cursor-pointer flex-1">
                            <div className="font-medium">{option.label}</div>
                            <div className="text-xs text-muted-foreground">{option.desc}</div>
                          </Label>
                          {model === option.value && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            {/* Voice & Greeting */}
            <Card className="border-2 hover:border-purple-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center text-lg">
                  <Volume2 className="w-5 h-5 mr-2 text-purple-600" />
                  Voice & Greeting
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {/* Voice Selection - Cards */}
                <div className="space-y-3">
                  <Label>Voice Selection</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {VOICE_OPTIONS.map((option) => (
                      <div
                        key={option.value}
                        onClick={() => setVoice(option.value)}
                        className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          voice === option.value
                            ? 'border-purple-500 bg-purple-50 shadow-md'
                            : 'border-gray-200 hover:border-purple-300 hover:shadow'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Volume2 className={`w-4 h-4 ${voice === option.value ? 'text-purple-600' : 'text-gray-400'}`} />
                          {voice === option.value && <CheckCircle2 className="w-4 h-4 text-purple-600" />}
                        </div>
                        <div className="font-medium text-sm">{option.label}</div>
                        <div className="text-xs text-muted-foreground mt-1">{option.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Greeting Message */}
                <div className="space-y-2">
                  <Label htmlFor="greeting" className="flex items-center justify-between">
                    <span>Greeting Message (Optional)</span>
                    <span className="text-xs text-muted-foreground">{greetingChars}/200</span>
                  </Label>
                  <Textarea
                    id="greeting"
                    rows={3}
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    placeholder="e.g., สวัสดีครับ ยินดีต้อนรับสู่บริการของเรา มีอะไรให้ช่วยไหมครับ?"
                    maxLength={200}
                  />
                  <p className="text-xs text-muted-foreground">
                    The first message the agent will say when the call starts
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* System Prompt */}
            <Card className="border-2 hover:border-pink-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-pink-50 to-orange-50">
                <CardTitle className="flex items-center text-lg">
                  <MessageSquare className="w-5 h-5 mr-2 text-pink-600" />
                  System Prompt
                  <span className="text-red-500 ml-2">*</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="system-prompt" className="flex items-center justify-between">
                    <span>Agent Personality & Instructions</span>
                    <span className="text-xs text-muted-foreground">{promptChars}/2000</span>
                  </Label>
                  <Textarea
                    id="system-prompt"
                    rows={12}
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    placeholder="Define your agent's personality, tone, and behavior..."
                    className={!systemPrompt && !isValid ? 'border-red-500' : ''}
                    maxLength={2000}
                  />
                  <p className="text-xs text-muted-foreground">
                    The system prompt determines the agent's persona, knowledge, and how it responds to users
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Advanced Settings */}
          <div className="space-y-6">
            {/* Temperature */}
            <Card className="border-2 hover:border-orange-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50">
                <CardTitle className="flex items-center text-sm">
                  <Thermometer className="w-4 h-4 mr-2 text-orange-600" />
                  Temperature
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <RadioGroup value={temperature} onValueChange={(val: string) => setTemperature(val as 'deterministic' | 'creative' | 'more-creative')}>
                  <div className="space-y-2">
                    {[
                      { value: 'deterministic', label: 'Deterministic', desc: 'Consistent & predictable', icon: '🎯' },
                      { value: 'creative', label: 'Creative', desc: 'Balanced approach', icon: '✨' },
                      { value: 'more-creative', label: 'More Creative', desc: 'Highly creative', icon: '🚀' }
                    ].map((option) => (
                      <div
                        key={option.value}
                        className={`relative flex items-start space-x-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          temperature === option.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-300'
                        }`}
                        onClick={() => setTemperature(option.value as any)}
                      >
                        <RadioGroupItem value={option.value} id={`temp-${option.value}`} className="mt-1" />
                        <Label htmlFor={`temp-${option.value}`} className="cursor-pointer flex-1">
                          <div className="flex items-center space-x-2">
                            <span>{option.icon}</span>
                            <span className="font-medium text-sm">{option.label}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">{option.desc}</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Max Duration */}
            <Card className="border-2 hover:border-green-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center text-sm">
                  <Clock className="w-4 h-4 mr-2 text-green-600" />
                  Call Duration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="max-duration">Max Duration (minutes)</Label>
                  <Input
                    id="max-duration"
                    type="number"
                    value={maxDuration}
                    onChange={(e) => setMaxDuration(e.target.value)}
                    min="1"
                    max="120"
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum call duration in minutes
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Tools */}
            <Card className="border-2 hover:border-indigo-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-blue-50">
                <CardTitle className="flex items-center text-sm">
                  <Wrench className="w-4 h-4 mr-2 text-indigo-600" />
                  Agent Tools
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-3">
                {[
                  { key: 'endCall', label: 'End Call', desc: 'Allows agent to end calls', icon: '📞' },
                  { key: 'detectLanguage', label: 'Detect Language', desc: 'Auto-detect caller language', icon: '🌐' },
                  { key: 'transferToHuman', label: 'Transfer to Human', desc: 'Escalate to human agent', icon: '👤' }
                ].map((tool) => (
                  <div
                    key={tool.key}
                    className={`flex items-center justify-between p-3 rounded-lg border-2 transition-all ${
                      tools[tool.key as keyof typeof tools] ? 'border-indigo-200 bg-indigo-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start space-x-3 flex-1">
                      <span className="text-lg">{tool.icon}</span>
                      <div>
                        <Label htmlFor={tool.key} className="cursor-pointer font-medium text-sm">
                          {tool.label}
                        </Label>
                        <p className="text-xs text-muted-foreground">{tool.desc}</p>
                      </div>
                    </div>
                    <Switch
                      id={tool.key}
                      checked={tools[tool.key as keyof typeof tools]}
                      onCheckedChange={(checked) =>
                        setTools({ ...tools, [tool.key]: checked })
                      }
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Data Collection */}
            <Card className="border-2 hover:border-cyan-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-cyan-50 to-teal-50">
                <CardTitle className="flex items-center text-sm">
                  <Database className="w-4 h-4 mr-2 text-cyan-600" />
                  Data Collection
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between p-3 rounded-lg border-2 border-gray-200">
                  <div className="flex items-start space-x-3">
                    <span className="text-lg">📊</span>
                    <div>
                      <Label htmlFor="data-collection" className="cursor-pointer font-medium text-sm">
                        Enable Analytics
                      </Label>
                      <p className="text-xs text-muted-foreground">Extract call insights</p>
                    </div>
                  </div>
                  <Switch
                    id="data-collection"
                    checked={dataCollection}
                    onCheckedChange={setDataCollection}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Phone Number Assignment */}
            <Card className="border-2 hover:border-indigo-200 transition-colors">
              <CardHeader className="bg-gradient-to-r from-indigo-50 to-violet-50">
                <CardTitle className="flex items-center text-sm">
                  <Phone className="w-4 h-4 mr-2 text-indigo-600" />
                  Phone Number
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <PhoneNumberSelector
                  value={phoneNumberId}
                  onChange={setPhoneNumberId}
                  agentType={agentType as 'inbound' | 'outbound'}
                  userId={user?.id || ''}
                />
              </CardContent>
            </Card>

            {/* Validation Status */}
            <Card className={`border-2 ${isValid ? 'border-green-300 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
              <CardContent className="pt-6">
                <div className="flex items-start space-x-3">
                  {isValid ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-medium text-sm mb-1">
                      {isValid ? 'Ready to Save' : 'Missing Required Fields'}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {isValid ? (
                        'All required fields are filled'
                      ) : (
                        <ul className="list-disc list-inside space-y-1">
                          {!agentName && <li>Agent name required</li>}
                          {!systemPrompt && <li>System prompt required</li>}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions - Sticky Bottom Bar */}
        <div className="sticky bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg mt-8 -mx-8 px-8 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {isValid ? (
                <span className="flex items-center text-green-600">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Ready to save configuration
                </span>
              ) : (
                <span className="flex items-center text-amber-600">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Please complete required fields
                </span>
              )}
            </div>
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={() => router.push('/agent')}
                disabled={isSaving}
                size="lg"
              >
                Cancel
              </Button>
              <Button
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:shadow-lg transition-all"
                onClick={handleSaveAgent}
                disabled={!isValid || isSaving}
                size="lg"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save Agent Configuration'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

// Main component with Suspense boundary
export default function ConfigureAgentPage() {
  return (
    <Suspense fallback={
      <DashboardLayout>
        <div className="p-8 max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-64 bg-gray-200 rounded"></div>
                <div className="h-48 bg-gray-200 rounded"></div>
                <div className="h-96 bg-gray-200 rounded"></div>
              </div>
              <div className="space-y-6">
                <div className="h-48 bg-gray-200 rounded"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    }>
      <ConfigureAgentContent />
    </Suspense>
  );
}

// Force dynamic rendering for this page
export const dynamic = 'force-dynamic';
