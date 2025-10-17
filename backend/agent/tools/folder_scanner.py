import os
import re
import json
from typing import List, Dict, Any, Optional
from pathlib import Path

class FolderScanner:
    def __init__(self):
        self.port_patterns = [
            # Common port configuration patterns
            r'port\s*[:=]\s*(\d+)',
            r'PORT\s*[:=]\s*(\d+)',
            r'listen\s*[:=]\s*(\d+)',
            r'LISTEN\s*[:=]\s*(\d+)',
            r'server\.port\s*[:=]\s*(\d+)',
            r'PORT\s*=\s*(\d+)',
            r'port\s*=\s*(\d+)',
            r'port:\s*(\d+)',
            r'port\s*(\d+)',
            r':(\d+)\s*#.*port',
            r'#.*port.*(\d+)',
            # Docker compose patterns
            r'ports:\s*["\']?(\d+):',
            r'-\s*(\d+):',
            # Environment variable patterns
            r'PORT\s*=\s*(\d+)',
            r'port\s*=\s*(\d+)',
            # Config file patterns
            r'"port":\s*(\d+)',
            r"'port':\s*(\d+)",
            r'port\s*=\s*(\d+)',
            # Nginx/Apache patterns
            r'listen\s+(\d+)',
            r'Listen\s+(\d+)',
        ]
        
        self.config_files = [
            '.env', '.env.local', '.env.development', '.env.production',
            'docker-compose.yml', 'docker-compose.yaml', 'docker-compose.dev.yml',
            'package.json', 'composer.json', 'requirements.txt', 'Pipfile',
            'config.json', 'config.yaml', 'config.yml', 'settings.json',
            'app.json', 'app.yaml', 'app.yml', 'server.json',
            'nginx.conf', 'apache.conf', 'httpd.conf',
            'application.properties', 'application.yml', 'application.yaml',
            'web.config', 'app.config', 'config.toml', 'Cargo.toml',
            'pyproject.toml', 'setup.py', 'manage.py', 'main.py',
            'index.js', 'app.js', 'server.js', 'main.js',
            'app.py', 'server.py', 'main.py', 'run.py',
            'main.go', 'main.rs', 'main.java', 'main.c',
        ]

    def scan_folder(self, folder_path: str) -> List[Dict[str, Any]]:
        """Scan a folder for port configurations."""
        discovered_ports = []
        
        if not os.path.exists(folder_path):
            return discovered_ports
            
        for root, dirs, files in os.walk(folder_path):
            # Skip common directories that don't contain config files
            dirs[:] = [d for d in dirs if d not in {'.git', 'node_modules', '__pycache__', '.venv', 'venv', 'target', 'build', 'dist'}]
            
            for file in files:
                if self._is_config_file(file):
                    file_path = os.path.join(root, file)
                    ports = self._scan_file(file_path, folder_path)
                    discovered_ports.extend(ports)
        
        return discovered_ports

    def _is_config_file(self, filename: str) -> bool:
        """Check if a file is likely to contain port configurations."""
        filename_lower = filename.lower()
        
        # Check exact matches
        if filename_lower in self.config_files:
            return True
            
        # Check extensions
        config_extensions = ['.json', '.yaml', '.yml', '.toml', '.ini', '.conf', '.config', '.env', '.properties']
        if any(filename_lower.endswith(ext) for ext in config_extensions):
            return True
            
        # Check for common config file patterns
        config_patterns = ['config', 'settings', 'app', 'server', 'main', 'index', 'package', 'compose']
        if any(pattern in filename_lower for pattern in config_patterns):
            return True
            
        return False

    def _scan_file(self, file_path: str, base_folder: str) -> List[Dict[str, Any]]:
        """Scan a single file for port configurations."""
        discovered_ports = []
        
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
                lines = content.split('\n')
                
                for line_num, line in enumerate(lines, 1):
                    for pattern in self.port_patterns:
                        matches = re.finditer(pattern, line, re.IGNORECASE)
                        for match in matches:
                            try:
                                port = int(match.group(1))
                                if 1 <= port <= 65535:  # Valid port range
                                    discovered_ports.append({
                                        'folder': base_folder,
                                        'file': os.path.relpath(file_path, base_folder),
                                        'port': port,
                                        'line': line_num,
                                        'context': line.strip(),
                                        'confidence': self._calculate_confidence(line, pattern)
                                    })
                            except ValueError:
                                continue
                                
        except Exception as e:
            print(f"Error scanning file {file_path}: {e}")
            
        return discovered_ports

    def _calculate_confidence(self, line: str, pattern: str) -> float:
        """Calculate confidence score for a port discovery."""
        confidence = 0.5  # Base confidence
        
        line_lower = line.lower()
        
        # High confidence indicators
        if 'port' in line_lower and ('=' in line or ':' in line):
            confidence += 0.3
        if 'listen' in line_lower:
            confidence += 0.2
        if 'server' in line_lower and 'port' in line_lower:
            confidence += 0.2
        if any(keyword in line_lower for keyword in ['app', 'server', 'main', 'config']):
            confidence += 0.1
            
        # Very high confidence for specific patterns
        if re.search(r'port\s*[:=]\s*\d+', line_lower):
            confidence = 0.9
        if re.search(r'PORT\s*=\s*\d+', line_lower):
            confidence = 0.95
        if re.search(r'listen\s+\d+', line_lower):
            confidence = 0.9
            
        return min(confidence, 1.0)

    def get_repo_structure(self, folder_path: str) -> Dict[str, Any]:
        """Get repository structure for better LLM context."""
        structure = {
            'type': 'unknown',
            'files': [],
            'directories': [],
            'config_files': [],
            'package_managers': []
        }
        
        if not os.path.exists(folder_path):
            return structure
            
        # Detect project type
        if os.path.exists(os.path.join(folder_path, 'package.json')):
            structure['type'] = 'nodejs'
            structure['package_managers'].append('npm')
        elif os.path.exists(os.path.join(folder_path, 'requirements.txt')):
            structure['type'] = 'python'
            structure['package_managers'].append('pip')
        elif os.path.exists(os.path.join(folder_path, 'Cargo.toml')):
            structure['type'] = 'rust'
            structure['package_managers'].append('cargo')
        elif os.path.exists(os.path.join(folder_path, 'go.mod')):
            structure['type'] = 'go'
        elif os.path.exists(os.path.join(folder_path, 'pom.xml')):
            structure['type'] = 'java'
            structure['package_managers'].append('maven')
        elif os.path.exists(os.path.join(folder_path, 'composer.json')):
            structure['type'] = 'php'
            structure['package_managers'].append('composer')
            
        # Scan for important files
        for root, dirs, files in os.walk(folder_path):
            # Limit depth to avoid too much recursion
            depth = root[len(folder_path):].count(os.sep)
            if depth > 3:
                dirs[:] = []
                continue
                
            for file in files:
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, folder_path)
                
                if self._is_config_file(file):
                    structure['config_files'].append(rel_path)
                else:
                    structure['files'].append(rel_path)
                    
            for dir_name in dirs:
                if not dir_name.startswith('.'):
                    structure['directories'].append(os.path.relpath(os.path.join(root, dir_name), folder_path))
        
        return structure

def scan_folders_for_ports(folders: List[str]) -> List[Dict[str, Any]]:
    """Scan multiple folders for port configurations."""
    scanner = FolderScanner()
    all_ports = []
    
    for folder in folders:
        ports = scanner.scan_folder(folder)
        all_ports.extend(ports)
        
    return all_ports

def get_repo_structures(folders: List[str]) -> Dict[str, Dict[str, Any]]:
    """Get repository structures for multiple folders."""
    scanner = FolderScanner()
    structures = {}
    
    for folder in folders:
        structures[folder] = scanner.get_repo_structure(folder)
        
    return structures
