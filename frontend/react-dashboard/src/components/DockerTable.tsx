import React, { useState } from 'react';

interface DockerContainer {
  id: string;
  name: string;
  image: string;
  status: string;
  ports: any;
}

interface DockerTableProps {
  containers: DockerContainer[];
  onRefresh: () => void;
  isLoading: boolean;
}

const DockerTable: React.FC<DockerTableProps> = ({ containers, onRefresh, isLoading }) => {
  const [selectedContainers, setSelectedContainers] = useState<string[]>([]);

  const handleStopContainer = async (containerId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/docker/stop/${containerId}`, {
        method: 'POST',
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error stopping container:', error);
    }
  };

  const handleStartContainer = async (containerId: string) => {
    try {
      const response = await fetch(`http://localhost:8000/docker/start/${containerId}`, {
        method: 'POST',
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error starting container:', error);
    }
  };

  const handleSelectContainer = (containerId: string) => {
    setSelectedContainers(prev => 
      prev.includes(containerId) 
        ? prev.filter(id => id !== containerId)
        : [...prev, containerId]
    );
  };

  const handleSelectAll = () => {
    if (selectedContainers.length === containers.length) {
      setSelectedContainers([]);
    } else {
      setSelectedContainers(containers.map(c => c.id));
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status.toLowerCase()) {
      case 'running':
        return {
          color: '#10b981',
          bgColor: 'rgba(16, 185, 129, 0.1)',
          borderColor: 'rgba(16, 185, 129, 0.2)',
          label: 'Running'
        };
      case 'exited':
        return {
          color: '#6b7280',
          bgColor: 'rgba(107, 114, 128, 0.1)',
          borderColor: 'rgba(107, 114, 128, 0.2)',
          label: 'Stopped'
        };
      case 'paused':
        return {
          color: '#f59e0b',
          bgColor: 'rgba(245, 158, 11, 0.1)',
          borderColor: 'rgba(245, 158, 11, 0.2)',
          label: 'Paused'
        };
      default:
        return {
          color: '#ef4444',
          bgColor: 'rgba(239, 68, 68, 0.1)',
          borderColor: 'rgba(239, 68, 68, 0.2)',
          label: status
        };
    }
  };

  const formatPorts = (ports: any) => {
    if (!ports) return 'No ports';
    return Object.entries(ports).map(([containerPort, hostPorts]) => {
      const hostPort = (hostPorts as any[])?.[0]?.HostPort || 'N/A';
      return `${hostPort}:${containerPort.split('/')[0]}`;
    }).join(', ');
  };

  const getRunningContainers = () => {
    return containers.filter(c => c.status.toLowerCase() === 'running').length;
  };

  if (isLoading) {
    return (
      <div className="docker-table-container">
        <div className="table-header">
          <div className="table-title">
            <h2>Docker Containers</h2>
            <div className="container-count">
              <div className="status-dot"></div>
              <span>Loading...</span>
            </div>
          </div>
          <button className="refresh-btn" disabled>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 15A9 9 0 1 1 5.64 5.64L23 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading containers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="docker-table-container">
      <div className="table-header">
        <div className="table-title">
          <h2>Docker Containers</h2>
          <div className="container-count">
            <div className="status-dot"></div>
            <span>{getRunningContainers()} running, {containers.length} total</span>
          </div>
        </div>
        <div className="table-actions">
          {containers.length > 0 && (
            <button 
              className="select-all-btn"
              onClick={handleSelectAll}
            >
              {selectedContainers.length === containers.length ? 'Deselect All' : 'Select All'}
            </button>
          )}
          <button className="refresh-btn" onClick={onRefresh}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 15A9 9 0 1 1 5.64 5.64L23 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {containers.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>No containers found</h3>
          <p>No Docker containers detected. Make sure Docker is running and try refreshing.</p>
          <button className="scan-btn" onClick={onRefresh}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 15A9 9 0 1 1 5.64 5.64L23 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Refresh
          </button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="modern-table">
            <thead>
              <tr>
                <th className="checkbox-col">
                  <input
                    type="checkbox"
                    checked={selectedContainers.length === containers.length && containers.length > 0}
                    onChange={handleSelectAll}
                    className="table-checkbox"
                  />
                </th>
                <th className="container-col">Container</th>
                <th className="image-col">Image</th>
                <th className="status-col">Status</th>
                <th className="ports-col">Ports</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {containers.map((container) => {
                const statusInfo = getStatusInfo(container.status);
                const isSelected = selectedContainers.includes(container.id);
                const isRunning = container.status.toLowerCase() === 'running';
                
                return (
                  <tr 
                    key={container.id} 
                    className={`table-row ${isSelected ? 'selected' : ''}`}
                  >
                    <td className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectContainer(container.id)}
                        className="table-checkbox"
                      />
                    </td>
                    <td className="container-col">
                      <div className="container-cell">
                        <div className="container-name">{container.name}</div>
                        <div className="container-id">{container.id.substring(0, 12)}</div>
                      </div>
                    </td>
                    <td className="image-col">
                      <div className="image-cell">
                        <div className="image-name">{container.image}</div>
                      </div>
                    </td>
                    <td className="status-col">
                      <div 
                        className="status-badge"
                        style={{
                          color: statusInfo.color,
                          backgroundColor: statusInfo.bgColor,
                          borderColor: statusInfo.borderColor
                        }}
                      >
                        <div 
                          className="status-dot"
                          style={{ backgroundColor: statusInfo.color }}
                        ></div>
                        {statusInfo.label}
                      </div>
                    </td>
                    <td className="ports-col">
                      <div className="ports-cell">
                        {formatPorts(container.ports)}
                      </div>
                    </td>
                    <td className="actions-col">
                      <div className="action-buttons">
                        {isRunning ? (
                          <button
                            className="action-btn danger"
                            onClick={() => handleStopContainer(container.id)}
                            title="Stop container"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            Stop
                          </button>
                        ) : (
                          <button
                            className="action-btn success"
                            onClick={() => handleStartContainer(container.id)}
                            title="Start container"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <polygon points="5,3 19,12 5,21" stroke="currentColor" strokeWidth="2" fill="currentColor"/>
                            </svg>
                            Start
                          </button>
                        )}
                        <button
                          className="action-btn info"
                          title="View logs"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <path d="M14 2H6A2 2 0 0 0 4 4V20A2 2 0 0 0 6 22H18A2 2 0 0 0 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2"/>
                            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2"/>
                            <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
                            <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
                            <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        </button>
                        <button
                          className="action-btn secondary"
                          title="Inspect container"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                            <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DockerTable;