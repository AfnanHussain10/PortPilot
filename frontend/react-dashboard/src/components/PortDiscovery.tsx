import { useState } from 'react';

interface PortDiscoveryProps {
  selectedFolders: string[];
  selectedContainers: string[];
  onPortsDiscovered: (ports: any[]) => void;
  onConflictsFound: (conflicts: any[]) => void;
}

const PortDiscovery: React.FC<PortDiscoveryProps> = ({
  selectedFolders,
  selectedContainers,
  onPortsDiscovered,
  onConflictsFound
}) => {
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [discoveryResults, setDiscoveryResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleStartDiscovery = async () => {
    if (selectedFolders.length === 0 && selectedContainers.length === 0) {
      setError('Please select at least one folder or container to scan');
      return;
    }

    setIsDiscovering(true);
    setError(null);
    setDiscoveryResults(null);

    try {
      const response = await fetch('http://localhost:8000/ai/discover-ports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          folders: selectedFolders,
          containers: selectedContainers
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to start port discovery');
      }

      const data = await response.json();
      setDiscoveryResults(data);
      onPortsDiscovered(data.discovered_ports || []);
      onConflictsFound(data.conflicts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during discovery');
    } finally {
      setIsDiscovering(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return {
          color: '#10b981',
          bgColor: 'rgba(16, 185, 129, 0.1)',
          borderColor: 'rgba(16, 185, 129, 0.2)',
          label: 'Completed'
        };
      case 'in_progress':
        return {
          color: '#f59e0b',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          borderColor: 'rgba(245, 158, 11, 0.2)',
          label: 'In Progress'
        };
      case 'error':
        return {
          color: '#ef4444',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          borderColor: 'rgba(239, 68, 68, 0.2)',
          label: 'Error'
        };
      default:
        return {
          color: '#6b7280',
          bgColor: 'rgba(107, 114, 128, 0.1)',
          borderColor: 'rgba(107, 114, 128, 0.2)',
          label: status
        };
    }
  };

  return (
    <div className="discovery-container">
      <div className="discovery-header">
        <div className="discovery-title">
          <h2>AI Port Discovery</h2>
          <p>Let AI scan your selected folders and containers to discover port configurations</p>
        </div>
        <div className="discovery-actions">
          <button
            className="discovery-btn"
            onClick={handleStartDiscovery}
            disabled={isDiscovering || (selectedFolders.length === 0 && selectedContainers.length === 0)}
          >
            {isDiscovering ? (
              <>
                <div className="loading-spinner small"></div>
                Discovering...
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M21 16V8A2 2 0 0 0 19 6H5A2 2 0 0 0 3 8V16A2 2 0 0 0 5 18H19A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2"/>
                  <path d="M7 10H7.01M17 10H17.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Start Discovery
              </>
            )}
          </button>
        </div>
      </div>

      {/* Selection Summary */}
      <div className="selection-summary">
        <div className="summary-item">
          <div className="summary-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-label">Folders Selected</div>
            <div className="summary-value">{selectedFolders.length}</div>
          </div>
        </div>
        <div className="summary-item">
          <div className="summary-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="summary-content">
            <div className="summary-label">Containers Selected</div>
            <div className="summary-value">{selectedContainers.length}</div>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-state">
          <div className="error-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2"/>
              <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <div className="error-content">
            <h4>Discovery Failed</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Discovery Results */}
      {discoveryResults && (
        <div className="discovery-results">
          <div className="results-header">
            <h3>Discovery Results</h3>
            <div 
              className="status-badge"
              style={{
                color: getStatusInfo('completed').color,
                backgroundColor: getStatusInfo('completed').bgColor,
                borderColor: getStatusInfo('completed').borderColor
              }}
            >
              <div 
                className="status-dot"
                style={{ backgroundColor: getStatusInfo('completed').color }}
              ></div>
              Completed
            </div>
          </div>

          <div className="results-grid">
            <div className="result-card">
              <div className="result-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                  <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <div className="result-content">
                <div className="result-value">{discoveryResults.discovered_ports?.length || 0}</div>
                <div className="result-label">Ports Discovered</div>
              </div>
            </div>

            <div className="result-card">
              <div className="result-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="result-content">
                <div className="result-value">{discoveryResults.conflicts?.length || 0}</div>
                <div className="result-label">Conflicts Found</div>
              </div>
            </div>

            <div className="result-card">
              <div className="result-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <div className="result-content">
                <div className="result-value">{discoveryResults.folders_scanned || 0}</div>
                <div className="result-label">Folders Scanned</div>
              </div>
            </div>
          </div>

          {/* Discovered Ports List */}
          {discoveryResults.discovered_ports && discoveryResults.discovered_ports.length > 0 && (
            <div className="discovered-ports">
              <h4>Discovered Ports</h4>
              <div className="ports-list">
                {discoveryResults.discovered_ports.map((port: any, index: number) => (
                  <div key={index} className="port-item">
                    <div className="port-info">
                      <div className="port-number">{port.port}</div>
                      <div className="port-details">
                        <div className="port-file">{port.file}</div>
                        <div className="port-context">{port.context}</div>
                      </div>
                    </div>
                    <div className="port-actions">
                      <button className="action-btn info">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                          <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Conflicts List */}
          {discoveryResults.conflicts && discoveryResults.conflicts.length > 0 && (
            <div className="conflicts-found">
              <h4>Port Conflicts</h4>
              <div className="conflicts-list">
                {discoveryResults.conflicts.map((conflict: any, index: number) => (
                  <div key={index} className="conflict-item">
                    <div className="conflict-info">
                      <div className="conflict-port">Port {conflict.port}</div>
                      <div className="conflict-files">
                        {conflict.files?.map((file: string, fileIndex: number) => (
                          <span key={fileIndex} className="conflict-file">{file}</span>
                        ))}
                      </div>
                    </div>
                    <div className="conflict-actions">
                      <button className="action-btn danger">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Resolve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!discoveryResults && !isDiscovering && !error && (
        <div className="empty-state">
          <div className="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path d="M21 16V8A2 2 0 0 0 19 6H5A2 2 0 0 0 3 8V16A2 2 0 0 0 5 18H19A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M7 10H7.01M17 10H17.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h3>Ready to Discover</h3>
          <p>Select folders and containers above, then click "Start Discovery" to begin AI-powered port scanning.</p>
        </div>
      )}
    </div>
  );
};

export default PortDiscovery;