import { useState } from 'react';

interface FolderSelectorProps {
  selectedFolders: string[];
  onFoldersChange: (folders: string[]) => void;
}

const FolderSelector: React.FC<FolderSelectorProps> = ({
  selectedFolders,
  onFoldersChange
}) => {
  const [newFolder, setNewFolder] = useState('');

  const handleAddFolder = () => {
    if (newFolder.trim() && !selectedFolders.includes(newFolder.trim())) {
      onFoldersChange([...selectedFolders, newFolder.trim()]);
      setNewFolder('');
    }
  };

  const handleRemoveFolder = (folderToRemove: string) => {
    onFoldersChange(selectedFolders.filter(folder => folder !== folderToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddFolder();
    }
  };

  const handleBrowseFolders = () => {
    // In a real implementation, this would open a file dialog
    alert('File dialog would open here to select folders');
  };

  const handleAutoDetect = () => {
    // In a real implementation, this would scan for common project folders
    const commonPaths = [
      'C:\\Users\\afnan\\Documents\\Projects',
      'C:\\Users\\afnan\\Desktop\\Development',
      'D:\\Projects',
      'D:\\Development'
    ];
    
    const detectedFolders = commonPaths.filter(path => 
      !selectedFolders.includes(path)
    );
    
    if (detectedFolders.length > 0) {
      onFoldersChange([...selectedFolders, ...detectedFolders]);
    } else {
      alert('No common project folders detected');
    }
  };

  return (
    <div className="folder-selector-container">
      <div className="folder-header">
        <div className="folder-title">
          <h2>Folder Selection</h2>
          <p>Choose folders containing your projects for AI-powered port discovery</p>
        </div>
        <div className="folder-count">
          <div className="count-badge">
            {selectedFolders.length} selected
          </div>
        </div>
      </div>

      {/* Add Folder Input */}
      <div className="add-folder-section">
        <div className="input-group">
          <div className="input-wrapper">
            <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <input
              type="text"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter folder path (e.g., C:\Users\afnan\Projects)"
              className="folder-input"
            />
          </div>
          <button
            onClick={handleAddFolder}
            disabled={!newFolder.trim()}
            className="add-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            Add Folder
          </button>
        </div>
      </div>

      {/* Selected Folders */}
      <div className="folders-section">
        <div className="section-header">
          <h3>Selected Folders</h3>
          {selectedFolders.length > 0 && (
            <button
              onClick={() => onFoldersChange([])}
              className="clear-all-btn"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 6V4A2 2 0 0 1 10 2H14A2 2 0 0 1 16 4V6M19 6V20A2 2 0 0 1 17 22H7A2 2 0 0 1 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Clear All
            </button>
          )}
        </div>

        {selectedFolders.length === 0 ? (
          <div className="empty-folders">
            <div className="empty-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <p>No folders selected yet</p>
            <span>Add folders to start tracking ports</span>
          </div>
        ) : (
          <div className="folders-list">
            {selectedFolders.map((folder, index) => (
              <div key={index} className="folder-item">
                <div className="folder-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M22 19A2 2 0 0 1 20 21H4A2 2 0 0 1 2 19V5A2 2 0 0 1 4 3H9L11 5H20A2 2 0 0 1 22 7V19Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <div className="folder-content">
                  <div className="folder-path">{folder}</div>
                  <div className="folder-status">
                    <div className="status-dot"></div>
                    Ready for scanning
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveFolder(folder)}
                  className="remove-btn"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="quick-actions-section">
        <h3>Quick Actions</h3>
        <div className="actions-grid">
          <button
            onClick={handleBrowseFolders}
            className="action-btn secondary"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6A2 2 0 0 0 4 4V20A2 2 0 0 0 6 22H18A2 2 0 0 0 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2"/>
              <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
              <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
              <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Browse Folders
          </button>
          <button
            onClick={handleAutoDetect}
            className="action-btn secondary"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Auto-Detect
          </button>
        </div>
      </div>
    </div>
  );
};

export default FolderSelector;