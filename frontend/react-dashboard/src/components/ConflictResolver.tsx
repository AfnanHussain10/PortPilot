import { useState } from 'react';

interface ConflictResolverProps {
  conflicts: any[];
  discoveredPorts: any[];
  onConflictsResolved: (conflicts: any[]) => void;
}

const ConflictResolver: React.FC<ConflictResolverProps> = ({
  conflicts,
  discoveredPorts,
  onConflictsResolved
}) => {
  const [isResolving, setIsResolving] = useState(false);
  const [selectedConflicts, setSelectedConflicts] = useState<string[]>([]);
  const [resolutionResults, setResolutionResults] = useState<any>(null);

  const handleSelectConflict = (conflictId: string) => {
    setSelectedConflicts(prev => 
      prev.includes(conflictId) 
        ? prev.filter(id => id !== conflictId)
        : [...prev, conflictId]
    );
  };

  const handleSelectAll = () => {
    if (selectedConflicts.length === conflicts.length) {
      setSelectedConflicts([]);
    } else {
      setSelectedConflicts(conflicts.map((_, index) => index.toString()));
    }
  };

  const handleResolveConflicts = async () => {
    if (selectedConflicts.length === 0) {
      return;
    }

    setIsResolving(true);
    setResolutionResults(null);

    try {
      const resolutions = selectedConflicts.map(conflictId => {
        const conflict = conflicts[parseInt(conflictId)];
        return {
          port: conflict.port,
          new_port: conflict.suggested_port || conflict.port + 1000
        };
      });

      const response = await fetch('http://localhost:8000/ai/resolve-conflicts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ resolutions }),
      });

      if (!response.ok) {
        throw new Error('Failed to resolve conflicts');
      }

      const data = await response.json();
      setResolutionResults(data);
      
      // Remove resolved conflicts
      const remainingConflicts = conflicts.filter((_, index) => 
        !selectedConflicts.includes(index.toString())
      );
      onConflictsResolved(remainingConflicts);
      setSelectedConflicts([]);
    } catch (error) {
      console.error('Error resolving conflicts:', error);
    } finally {
      setIsResolving(false);
    }
  };

  const getConflictSeverity = (conflict: any) => {
    const fileCount = conflict.files?.length || 0;
    if (fileCount > 3) return 'high';
    if (fileCount > 1) return 'medium';
    return 'low';
  };

  const getSeverityInfo = (severity: string) => {
    switch (severity) {
      case 'high':
        return {
          color: '#ef4444',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          borderColor: 'rgba(239, 68, 68, 0.2)',
          label: 'High'
        };
      case 'medium':
        return {
          color: '#f59e0b',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          borderColor: 'rgba(245, 158, 11, 0.2)',
          label: 'Medium'
        };
      case 'low':
        return {
          color: '#10b981',
          bgColor: 'rgba(16, 185, 129, 0.1)',
          borderColor: 'rgba(16, 185, 129, 0.2)',
          label: 'Low'
        };
      default:
        return {
          color: '#6b7280',
          bgColor: 'rgba(107, 114, 128, 0.1)',
          borderColor: 'rgba(107, 114, 128, 0.2)',
          label: 'Unknown'
        };
    }
  };

  return (
    <div className="conflict-resolver-container">
      <div className="conflict-header">
        <div className="conflict-title">
          <h2>Port Conflict Resolution</h2>
          <p>Resolve port conflicts discovered during AI scanning</p>
        </div>
        <div className="conflict-actions">
          {conflicts.length > 0 && (
            <>
              <button 
                className="select-all-btn"
                onClick={handleSelectAll}
              >
                {selectedConflicts.length === conflicts.length ? 'Deselect All' : 'Select All'}
              </button>
              <button
                className="resolve-btn"
                onClick={handleResolveConflicts}
                disabled={isResolving || selectedConflicts.length === 0}
              >
                {isResolving ? (
                  <>
                    <div className="loading-spinner small"></div>
                    Resolving...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Resolve Selected ({selectedConflicts.length})
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Resolution Results */}
      {resolutionResults && (
        <div className="resolution-results">
          <div className="results-header">
            <h3>Resolution Complete</h3>
            <div 
              className="status-badge"
              style={{
                color: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderColor: 'rgba(16, 185, 129, 0.2)'
              }}
            >
              <div 
                className="status-dot"
                style={{ backgroundColor: '#10b981' }}
              ></div>
              Success
            </div>
          </div>
          <div className="results-content">
            <p>Successfully resolved {resolutionResults.resolved_count || selectedConflicts.length} conflicts</p>
            <div className="resolved-files">
              {resolutionResults.updated_files?.map((file: string, index: number) => (
                <div key={index} className="resolved-file">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {file}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Conflicts List */}
      {conflicts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>No Conflicts Found</h3>
          <p>Great! No port conflicts were detected in your selected folders and containers.</p>
        </div>
      ) : (
        <div className="conflicts-list">
          {conflicts.map((conflict, index) => {
            const severity = getConflictSeverity(conflict);
            const severityInfo = getSeverityInfo(severity);
            const isSelected = selectedConflicts.includes(index.toString());
            
            return (
              <div 
                key={index} 
                className={`conflict-item ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelectConflict(index.toString())}
              >
                <div className="conflict-checkbox">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleSelectConflict(index.toString())}
                    className="table-checkbox"
                  />
                </div>
                
                <div className="conflict-content">
                  <div className="conflict-header">
                    <div className="conflict-port">
                      <span className="port-number">Port {conflict.port}</span>
                      <div 
                        className="severity-badge"
                        style={{
                          color: severityInfo.color,
                          backgroundColor: severityInfo.bgColor,
                          borderColor: severityInfo.borderColor
                        }}
                      >
                        {severityInfo.label}
                      </div>
                    </div>
                    <div className="conflict-suggestion">
                      Suggested: Port {conflict.suggested_port || conflict.port + 1000}
                    </div>
                  </div>
                  
                  <div className="conflict-files">
                    <div className="files-label">Found in {conflict.files?.length || 0} files:</div>
                    <div className="files-list">
                      {conflict.files?.map((file: string, fileIndex: number) => (
                        <div key={fileIndex} className="file-item">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <path d="M14 2H6A2 2 0 0 0 4 4V20A2 2 0 0 0 6 22H18A2 2 0 0 0 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          {file}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="conflict-actions">
                  <button 
                    className="action-btn info"
                    onClick={(e) => {
                      e.stopPropagation();
                      // Handle individual conflict resolution
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                      <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Statistics */}
      {discoveredPorts.length > 0 && (
        <div className="conflict-stats">
          <h4>Discovery Statistics</h4>
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{discoveredPorts.length}</div>
              <div className="stat-label">Total Ports Found</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{conflicts.length}</div>
              <div className="stat-label">Conflicts Detected</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">
                {Math.round((conflicts.length / discoveredPorts.length) * 100) || 0}%
              </div>
              <div className="stat-label">Conflict Rate</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConflictResolver;