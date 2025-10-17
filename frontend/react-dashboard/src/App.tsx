import { useState, useEffect } from 'react';
import './App.css';
import PortTable from './components/PortTable';
import DockerTable from './components/DockerTable';
import FolderSelector from './components/FolderSelector';
import PortDiscovery from './components/PortDiscovery';
import ConflictResolver from './components/ConflictResolver';

interface PortInfo {
  port: number;
  pid: number | null;
  process_name: string;
  status: string;
}

interface DockerContainer {
  id: string;
  name: string;
  image: string;
  status: string;
  ports: any;
}

function App() {
  const [ports, setPorts] = useState<PortInfo[]>([]);
  const [containers, setContainers] = useState<DockerContainer[]>([]);
  const [selectedFolders, setSelectedFolders] = useState<string[]>([]);
  const [selectedContainers] = useState<string[]>([]);
  const [discoveredPorts, setDiscoveredPorts] = useState<any[]>([]);
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAIAgent, setShowAIAgent] = useState(false);

  // Fetch ports
  const fetchPorts = async () => {
    try {
      const response = await fetch('http://localhost:8000/ports/list');
      const data = await response.json();
      setPorts(data);
    } catch (error) {
      console.error('Error fetching ports:', error);
    }
  };

  // Fetch containers
  const fetchContainers = async () => {
    try {
      const response = await fetch('http://localhost:8000/docker/list');
      const data = await response.json();
      setContainers(data);
    } catch (error) {
      console.error('Error fetching containers:', error);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchPorts();
    fetchContainers();
  }, []);

  // Filter ports based on search
  const filteredPorts = ports.filter(port => 
    port.port.toString().includes(searchQuery) ||
    port.process_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter containers based on search
  const filteredContainers = containers.filter(container =>
    container.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    container.image.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app">
      {/* Modern Navigation */}
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <div className="logo">
              <div className="logo-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span className="logo-text">PortPilot</span>
            </div>
          </div>

          <div className="navbar-tabs">
            <button 
              className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
                <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
                <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
                <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Overview
            </button>
            <button 
              className={`tab ${activeTab === 'ports' ? 'active' : ''}`}
              onClick={() => setActiveTab('ports')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Ports
            </button>
            <button 
              className={`tab ${activeTab === 'docker' ? 'active' : ''}`}
              onClick={() => setActiveTab('docker')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Docker
            </button>
            <button 
              className={`tab ${activeTab === 'discovery' ? 'active' : ''}`}
              onClick={() => setActiveTab('discovery')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M21 16V8A2 2 0 0 0 19 6H5A2 2 0 0 0 3 8V16A2 2 0 0 0 5 18H19A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2"/>
                <path d="M7 10H7.01M17 10H17.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Discovery
            </button>
            <button 
              className={`tab ${activeTab === 'conflicts' ? 'active' : ''}`}
              onClick={() => setActiveTab('conflicts')}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Conflicts
            </button>
          </div>

          <div className="navbar-actions">
            <button 
              className="ai-agent-toggle"
              onClick={() => setShowAIAgent(!showAIAgent)}
            >
              <div className="ai-indicator"></div>
              <span>AI Agent</span>
            </button>
            <button className="settings-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                <path d="M19.4 15A1.65 1.65 0 0 0 21 13.5A1.65 1.65 0 0 0 19.4 12A1.65 1.65 0 0 0 21 10.5A1.65 1.65 0 0 0 19.4 9A1.65 1.65 0 0 0 18 7.5A1.65 1.65 0 0 0 16.6 9A1.65 1.65 0 0 0 15 10.5A1.65 1.65 0 0 0 16.6 12A1.65 1.65 0 0 0 15 13.5A1.65 1.65 0 0 0 16.6 15A1.65 1.65 0 0 0 18 16.5A1.65 1.65 0 0 0 19.4 15Z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {/* Search and Filters */}
        <div className="search-section">
          <div className="search-container">
            <div className="search-input-wrapper">
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              <input
                type="text"
                placeholder="Search ports, processes, containers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              {searchQuery && (
                <button 
                  className="clear-search"
                  onClick={() => setSearchQuery('')}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </button>
              )}
            </div>
            <div className="quick-actions">
              {/* Refresh */}
              <button className="quick-action-btn" onClick={fetchPorts}>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Smooth circular refresh icon */}
                  <path d="M21 2v6h-6" />
                  <path d="M21 13a9 9 0 1 1-2.64-6.36L21 8" />
                </svg>
                Refresh
              </button>

              {/* Scan */}
              <button className="quick-action-btn">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Refined scan icon */}
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
                Scan All
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'overview' && (
            <div className="overview-grid">
              <div className="stats-section">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-icon ports">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <div className="stat-value">{ports.length}</div>
                      <div className="stat-label">Active Ports</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon docker">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <div className="stat-value">{containers.length}</div>
                      <div className="stat-label">Docker Containers</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon conflicts">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <div className="stat-value">{conflicts.length}</div>
                      <div className="stat-label">Conflicts</div>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon folders">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                        <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <div className="stat-content">
                      <div className="stat-value">{selectedFolders.length}</div>
                      <div className="stat-label">Tracked Folders</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="activity-section">
                <div className="recent-activity">
                  <h3>Recent Activity</h3>
                  <div className="activity-list">
                    <div className="activity-item">
                      <div className="activity-icon">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="9" opacity="0.25" />
                          <path d="M12 3a9 9 0 0 1 9 9" />
                          <polyline points="12 7 12 12 15 15" />
                        </svg>
                      </div>
                      <div className="activity-content">
                        <div className="activity-text">Port scan completed</div>
                        <div className="activity-time">2 minutes ago</div>
                      </div>
                    </div>
                    <div className="activity-item">
                      <div className="activity-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <div className="activity-content">
                        <div className="activity-text">Docker containers refreshed</div>
                        <div className="activity-time">5 minutes ago</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ports' && (
            <PortTable 
              ports={filteredPorts} 
              onRefresh={fetchPorts}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'docker' && (
            <DockerTable 
              containers={filteredContainers} 
              onRefresh={fetchContainers}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'discovery' && (
            <div className="discovery-content">
              <FolderSelector 
                selectedFolders={selectedFolders}
                onFoldersChange={setSelectedFolders}
              />
              <PortDiscovery 
                selectedFolders={selectedFolders}
                selectedContainers={selectedContainers}
                onPortsDiscovered={setDiscoveredPorts}
                onConflictsFound={setConflicts}
              />
            </div>
          )}

          {activeTab === 'conflicts' && (
            <ConflictResolver 
              conflicts={conflicts}
              discoveredPorts={discoveredPorts}
              onConflictsResolved={setConflicts}
            />
          )}
        </div>
      </main>

      {/* AI Agent Sidebar */}
      {showAIAgent && (
        <div className="ai-agent-sidebar">
          <div className="ai-agent-header">
            <div className="ai-agent-title">
              <div className="ai-indicator active"></div>
              <span>PortPilot AI</span>
            </div>
            <button 
              className="close-ai-agent"
              onClick={() => setShowAIAgent(false)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </button>
          </div>
          <div className="ai-agent-content">
            <div className="ai-suggestions">
              <h4>Quick Commands</h4>
              <div className="suggestion-chips">
                <button className="suggestion-chip">Free port 3000</button>
                <button className="suggestion-chip">Show Docker ports</button>
                <button className="suggestion-chip">Kill node processes</button>
                <button className="suggestion-chip">Scan for conflicts</button>
              </div>
            </div>
            <div className="ai-chat">
              <div className="chat-messages">
                <div className="chat-message ai">
                  <div className="message-content">
                    Hello! I'm PortPilot AI. I can help you manage ports, resolve conflicts, and optimize your development environment. What would you like to do?
                  </div>
                </div>
              </div>
              <div className="chat-input">
                <input 
                  type="text" 
                  placeholder="Ask me anything about ports..."
                  className="chat-input-field"
                />
                <button className="chat-send">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
      </div>
      </div>
      )}
    </div>
  );
}

export default App;