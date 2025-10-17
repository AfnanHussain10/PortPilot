import React, { useState } from 'react';

interface PortInfo {
  port: number;
  pid: number | null;
  process_name: string;
  status: string;
}

interface PortTableProps {
  ports: PortInfo[];
  onRefresh: () => void;
  isLoading: boolean;
}

const PortTable: React.FC<PortTableProps> = ({ ports, onRefresh, isLoading }) => {
  const [selectedPorts, setSelectedPorts] = useState<number[]>([]);

  const handleFreePort = async (port: number) => {
    try {
      const response = await fetch(`http://localhost:8000/ports/free/${port}`, {
        method: 'POST',
      });
      if (response.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error('Error freeing port:', error);
    }
  };

  const handleSelectPort = (port: number) => {
    setSelectedPorts(prev => 
      prev.includes(port) 
        ? prev.filter(p => p !== port)
        : [...prev, port]
    );
  };

  const handleSelectAll = () => {
    if (selectedPorts.length === ports.length) {
      setSelectedPorts([]);
    } else {
      setSelectedPorts(ports.map(p => p.port));
    }
  };

  const getStatusInfo = (port: PortInfo) => {
    if (port.pid && port.process_name !== 'N/A') {
      return {
        status: 'active',
        label: 'In Use',
        color: '#ef4444',
        bgColor: 'rgba(239, 68, 68, 0.1)',
        borderColor: 'rgba(239, 68, 68, 0.2)'
      };
    }
    return {
      status: 'free',
      label: 'Free',
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      borderColor: 'rgba(16, 185, 129, 0.2)'
    };
  };

  if (isLoading) {
    return (
      <div className="port-table-container">
        <div className="table-header">
          <div className="table-title">
            <h2>Active Ports</h2>
            <div className="port-count">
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
          <p>Scanning ports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="port-table-container">
      <div className="table-header">
        <div className="table-title">
          <h2>Active Ports</h2>
          <div className="port-count">
            <div className="status-dot"></div>
            <span>{ports.length} ports found</span>
          </div>
        </div>
        <div className="table-actions">
          {ports.length > 0 && (
            <button 
              className="select-all-btn"
              onClick={handleSelectAll}
            >
              {selectedPorts.length === ports.length ? 'Deselect All' : 'Select All'}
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

      {ports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <h3>No ports found</h3>
          <p>No active ports detected. Click refresh to scan again.</p>
          <button className="scan-btn" onClick={onRefresh}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 15A9 9 0 1 1 5.64 5.64L23 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Scan Ports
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
                    checked={selectedPorts.length === ports.length && ports.length > 0}
                    onChange={handleSelectAll}
                    className="table-checkbox"
                  />
                </th>
                <th className="port-col">Port</th>
                <th className="status-col">Status</th>
                <th className="process-col">Process</th>
                <th className="pid-col">PID</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ports.map((portInfo) => {
                const statusInfo = getStatusInfo(portInfo);
                const isSelected = selectedPorts.includes(portInfo.port);
                
                return (
                  <tr 
                    key={portInfo.port} 
                    className={`table-row ${isSelected ? 'selected' : ''}`}
                  >
                    <td className="checkbox-col">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSelectPort(portInfo.port)}
                        className="table-checkbox"
                      />
                    </td>
                    <td className="port-col">
                      <div className="port-cell">
                        <div className="port-number">{portInfo.port}</div>
                        <div className="port-type">TCP</div>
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
                    <td className="process-col">
                      <div className="process-cell">
                        <div className="process-name">{portInfo.process_name}</div>
                        {portInfo.process_name !== 'N/A' && (
                          <div className="process-path">System Process</div>
                        )}
                      </div>
                    </td>
                    <td className="pid-col">
                      <div className="pid-cell">
                        {portInfo.pid ? (
                          <span className="pid-value">{portInfo.pid}</span>
                        ) : (
                          <span className="pid-empty">-</span>
                        )}
                      </div>
                    </td>
                    <td className="actions-col">
                      <div className="action-buttons">
                        {statusInfo.status === 'active' ? (
                          <button
                            className="action-btn danger"
                            onClick={() => handleFreePort(portInfo.port)}
                            title="Kill process and free port"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                            Kill
                          </button>
                        ) : (
                          <button
                            className="action-btn secondary"
                            onClick={() => handleFreePort(portInfo.port)}
                            title="Reserve port"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                            </svg>
                            Reserve
                          </button>
                        )}
                        <button
                          className="action-btn info"
                          title="View details"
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

export default PortTable;