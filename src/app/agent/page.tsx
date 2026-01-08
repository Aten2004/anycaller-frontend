'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { Users, Plus, Phone, PhoneOutgoing, X, ArrowLeft, BarChart3, Trash2, Edit, Power, Bot, Volume2, Cpu, Wrench } from 'lucide-react';
import { configApi } from '@/lib/api-backend';
import { ApiConfig } from '@/types/api-backend';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

export default function AgentsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, login } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [agentType, setAgentType] = useState<'inbound' | 'outbound' | null>(null);
  const [agents, setAgents] = useState<ApiConfig[]>([]);
  const [activeConfig, setActiveConfig] = useState<ApiConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<ApiConfig | null>(null);

  // Load agents from backend
  useEffect(() => {
    loadAgents();
  }, [user]);

  const loadAgents = async () => {
    try {
      setIsLoading(true);
      
      let url = '/api/agents';
      if (user?.id) {
        url += `?userId=${user.id}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch agents');
      }
      const configsData = await response.json();
      
      const activeConfigData = await configApi.getActive().catch(() => null);
      
      setAgents(configsData.configs || []);
      setActiveConfig(activeConfigData);
    } catch (error) {
      console.error('Error loading agents:', error);
      toast({
        title: 'Error',
        description: 'Failed to load agents',
        variant: 'destructive',
      });
      setAgents([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = (type: 'inbound' | 'outbound', template: string) => {
    // Redirect to configure page with parameters
    router.push(`/agent/configure?type=${type}&template=${template}`);
  };

  const handleStartFromBlank = () => {
    router.push('/agent/configure');
  };

  const handleBack = () => {
    if (agentType) {
      setAgentType(null);
    } else {
      setShowCreateModal(false);
    }
  };

  const handleActivateAgent = async (id: string) => {
    try {
      await configApi.activate(id);
      toast({
        title: 'Success',
        description: 'Agent activated successfully',
      });
      loadAgents();
    } catch (error) {
      console.error('Error activating agent:', error);
      toast({
        title: 'Error',
        description: 'Failed to activate agent',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAgent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this agent?')) {
      return;
    }

    try {
      await configApi.delete(id);
      toast({
        title: 'Success',
        description: 'Agent deleted successfully',
      });
      loadAgents();
    } catch (error) {
      console.error('Error deleting agent:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete agent',
        variant: 'destructive',
      });
    }
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Agents</h1>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Agent
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Loading agents...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && agents.length === 0 && (
          <div className="text-center py-20">
            <Users className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No agents yet</h3>
            <p className="text-gray-500 mb-6">Create your first agent to get started</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all"
            >
              Create Agent
            </button>
          </div>
        )}

        {/* Agents List */}
        {!isLoading && agents.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <div
                key={agent.id}
                className={`bg-white rounded-xl shadow-sm border-2 p-6 hover:shadow-md transition-all ${
                  activeConfig?.id === agent.id ? 'border-green-500' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {agent.name}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                        {agent.type}
                      </span>
                      {activeConfig?.id === agent.id && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded flex items-center">
                          <Power className="w-3 h-3 mr-1" />
                          Active
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {agent.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {agent.description}
                  </p>
                )}

                <div className="space-y-2 mb-4 text-sm text-gray-600">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Model:</span> 
                    <span className="text-xs px-2 py-0.5 bg-purple-50 text-purple-700 rounded">
                      {agent.model || 'GPT-4'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Voice:</span> 
                    <span className="capitalize">{agent.voice}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Language:</span> 
                    <span>{agent.language === 'th' ? '🇹🇭 Thai' : '🇬🇧 English'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Temperature:</span> 
                    <span>{agent.temperature}</span>
                  </div>
                  {agent.maxDuration && (
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Max Duration:</span> 
                      <span>{agent.maxDuration} min</span>
                    </div>
                  )}
                  {agent.greeting && (
                    <div className="pt-2 border-t border-gray-100">
                      <span className="font-medium text-xs text-gray-500">Greeting:</span>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2 italic">
                        "{agent.greeting}"
                      </p>
                    </div>
                  )}
                  {agent.tools && (
                    <div className="pt-2 border-t border-gray-100">
                      <span className="font-medium text-xs text-gray-500 block mb-1">Enabled Tools:</span>
                      <div className="flex flex-wrap gap-1">
                        {agent.tools.endCall && (
                          <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded">
                            📞 End Call
                          </span>
                        )}
                        {agent.tools.detectLanguage && (
                          <span className="text-xs px-2 py-0.5 bg-green-50 text-green-700 rounded">
                            🌐 Detect Language
                          </span>
                        )}
                        {agent.tools.transferToHuman && (
                          <span className="text-xs px-2 py-0.5 bg-orange-50 text-orange-700 rounded">
                            👤 Transfer
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  {agent.dataCollection?.enabled && (
                    <div className="pt-2 border-t border-gray-100">
                      <span className="text-xs px-2 py-0.5 bg-cyan-50 text-cyan-700 rounded">
                        📊 Analytics Enabled
                      </span>
                    </div>
                  )}
                  <div className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                    Created: {new Date(agent.createdAt || agent.created_at || '').toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {activeConfig?.id !== agent.id && (
                    <button
                      onClick={() => handleActivateAgent(agent.id)}
                      className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-all flex items-center justify-center"
                    >
                      <Power className="w-4 h-4 mr-1" />
                      Activate
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedAgent(agent)}
                    className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-all"
                    title="View Details"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteAgent(agent.id)}
                    className="px-3 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-all"
                    title="Delete Agent"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Agent Details Modal */}
      {selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-6 flex items-center justify-between rounded-t-2xl">
              <div>
                <h2 className="text-2xl font-bold mb-1">{selectedAgent.name}</h2>
                <p className="text-blue-100 text-sm">Agent Configuration Details</p>
              </div>
              <button 
                onClick={() => setSelectedAgent(null)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Bot className="w-5 h-5 mr-2 text-blue-600" />
                  Basic Information
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500">Type</label>
                      <p className="text-sm font-medium capitalize">{selectedAgent.type}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">Status</label>
                      <p className="text-sm font-medium">
                        {selectedAgent.isActive ? (
                          <span className="text-green-600">✓ Active</span>
                        ) : (
                          <span className="text-gray-600">○ Inactive</span>
                        )}
                      </p>
                    </div>
                  </div>
                  {selectedAgent.description && (
                    <div>
                      <label className="text-xs font-medium text-gray-500">Description</label>
                      <p className="text-sm text-gray-700">{selectedAgent.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500">Created</label>
                      <p className="text-sm">{new Date(selectedAgent.createdAt).toLocaleString()}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500">Last Updated</label>
                      <p className="text-sm">{new Date(selectedAgent.updatedAt).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Configuration */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Cpu className="w-5 h-5 mr-2 text-purple-600" />
                  AI Configuration
                </h3>
                <div className="bg-purple-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-purple-700">Model</label>
                      <p className="text-sm font-medium">{selectedAgent.model}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-purple-700">Temperature</label>
                      <p className="text-sm font-medium">{selectedAgent.temperature}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-purple-700">System Prompt</label>
                    <div className="mt-1 bg-white rounded p-3 text-sm text-gray-700 max-h-40 overflow-y-auto border border-purple-200">
                      {selectedAgent.prompt}
                    </div>
                  </div>
                </div>
              </div>

              {/* Voice Configuration */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Volume2 className="w-5 h-5 mr-2 text-pink-600" />
                  Voice & Language
                </h3>
                <div className="bg-pink-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-pink-700">Voice</label>
                      <p className="text-sm font-medium capitalize">{selectedAgent.voice}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-pink-700">Language</label>
                      <p className="text-sm font-medium">
                        {selectedAgent.language === 'th' ? '🇹🇭 Thai' : '🇬🇧 English'}
                      </p>
                    </div>
                  </div>
                  {selectedAgent.greeting && (
                    <div>
                      <label className="text-xs font-medium text-pink-700">Greeting Message</label>
                      <div className="mt-1 bg-white rounded p-3 text-sm text-gray-700 italic border border-pink-200">
                        "{selectedAgent.greeting}"
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Tools & Features */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                  <Wrench className="w-5 h-5 mr-2 text-orange-600" />
                  Tools & Features
                </h3>
                <div className="bg-orange-50 rounded-lg p-4 space-y-3">
                  {selectedAgent.maxDuration && (
                    <div>
                      <label className="text-xs font-medium text-orange-700">Max Call Duration</label>
                      <p className="text-sm font-medium">{selectedAgent.maxDuration} minutes</p>
                    </div>
                  )}
                  {selectedAgent.tools && (
                    <div>
                      <label className="text-xs font-medium text-orange-700 block mb-2">Enabled Tools</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedAgent.tools.endCall && (
                          <span className="text-sm px-3 py-1.5 bg-white text-orange-700 rounded-lg border border-orange-200">
                            📞 End Call
                          </span>
                        )}
                        {selectedAgent.tools.detectLanguage && (
                          <span className="text-sm px-3 py-1.5 bg-white text-orange-700 rounded-lg border border-orange-200">
                            🌐 Detect Language
                          </span>
                        )}
                        {selectedAgent.tools.transferToHuman && (
                          <span className="text-sm px-3 py-1.5 bg-white text-orange-700 rounded-lg border border-orange-200">
                            👤 Transfer to Human
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  {selectedAgent.dataCollection && (
                    <div>
                      <label className="text-xs font-medium text-orange-700">Data Collection</label>
                      <p className="text-sm font-medium">
                        {selectedAgent.dataCollection.enabled ? (
                          <span className="text-green-600">✓ Enabled</span>
                        ) : (
                          <span className="text-gray-600">✗ Disabled</span>
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3 pt-4 border-t">
                <button
                  onClick={() => {
                    router.push(`/agent/configure?id=${selectedAgent.id}`);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all flex items-center justify-center"
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Configuration
                </button>
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Agent Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {agentType && (
                  <button 
                    onClick={handleBack}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-600" />
                  </button>
                )}
                <h2 className="text-2xl font-bold text-gray-900">
                  {!agentType ? 'Create New Agent' : 'Create New Inbound Agent'}
                </h2>
              </div>
              <button 
                onClick={() => {
                  setShowCreateModal(false);
                  setAgentType(null);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="p-8">
              {!agentType ? (
                <div>
                  <p className="text-gray-600 text-center mb-8">
                    Choose how you want to start working with the agent
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <button
                      onClick={() => setAgentType('inbound')}
                      className="p-6 border-2 border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center group"
                    >
                      <Phone className="w-12 h-12 text-gray-400 group-hover:text-blue-600 mx-auto mb-3" />
                      <div className="text-lg font-semibold text-gray-900">Inbound</div>
                    </button>

                    <button
                      onClick={() => setAgentType('outbound')}
                      className="p-6 border-2 border-gray-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-center group"
                    >
                      <PhoneOutgoing className="w-12 h-12 text-gray-400 group-hover:text-purple-600 mx-auto mb-3" />
                      <div className="text-lg font-semibold text-gray-900">Outbound</div>
                    </button>
                  </div>

                  <div className="text-center">
                    <button 
                      onClick={handleStartFromBlank}
                      className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-all"
                    >
                      Start from Blank
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-gray-600 text-center mb-8">
                    Choose how you want to start working with the agent
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <button 
                      onClick={() => handleSelectTemplate('inbound', 'customer-support')}
                      className="p-6 border-2 border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-center group"
                    >
                      <Users className="w-12 h-12 text-gray-400 group-hover:text-blue-600 mx-auto mb-3" />
                      <div className="text-lg font-semibold text-gray-900">Customer support</div>
                    </button>

                    <button 
                      onClick={() => handleSelectTemplate('inbound', 'appointments')}
                      className="p-6 border-2 border-gray-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all text-center group"
                    >
                      <BarChart3 className="w-12 h-12 text-gray-400 group-hover:text-purple-600 mx-auto mb-3" />
                      <div className="text-lg font-semibold text-gray-900">Appointments</div>
                      <div className="text-sm text-gray-500">/Scheduler</div>
                    </button>
                  </div>

                  <div className="text-center">
                    <button 
                      onClick={() => router.push(`/agent/configure?type=${agentType}`)}
                      className="px-8 py-3 border-2 border-gray-300 rounded-xl text-gray-700 font-medium hover:bg-gray-50 transition-all"
                    >
                      Template
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}