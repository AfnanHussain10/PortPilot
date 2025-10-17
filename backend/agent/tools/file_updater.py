import os
import re
import shutil
import time
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import json

class FileUpdater:
    def __init__(self):
        self.backup_dir = "backups"
        self.ensure_backup_dir()

    def ensure_backup_dir(self):
        """Ensure backup directory exists."""
        if not os.path.exists(self.backup_dir):
            os.makedirs(self.backup_dir)

    def update_port_in_file(self, file_path: str, old_port: int, new_port: int, context: str = None) -> Dict[str, Any]:
        """Update a port in a specific file."""
        result = {
            'success': False,
            'file_path': file_path,
            'old_port': old_port,
            'new_port': new_port,
            'changes_made': 0,
            'error': None
        }

        try:
            # Create backup
            backup_path = self._create_backup(file_path)
            result['backup_path'] = backup_path

            # Read file content
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()

            # Update content
            updated_content, changes = self._replace_port_in_content(
                content, old_port, new_port, context
            )

            if changes > 0:
                # Write updated content
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(updated_content)
                
                result['success'] = True
                result['changes_made'] = changes
            else:
                result['error'] = f"No instances of port {old_port} found in context"

        except Exception as e:
            result['error'] = str(e)
            # Restore from backup if update failed
            if 'backup_path' in result:
                self._restore_from_backup(result['backup_path'], file_path)

        return result

    def _create_backup(self, file_path: str) -> str:
        """Create a backup of the file."""
        backup_filename = f"{Path(file_path).name}_{int(time.time())}.backup"
        backup_path = os.path.join(self.backup_dir, backup_filename)
        shutil.copy2(file_path, backup_path)
        return backup_path

    def _restore_from_backup(self, backup_path: str, original_path: str):
        """Restore file from backup."""
        shutil.copy2(backup_path, original_path)

    def _replace_port_in_content(self, content: str, old_port: int, new_port: int, context: str = None) -> Tuple[str, int]:
        """Replace port in content with context awareness."""
        changes = 0
        lines = content.split('\n')
        updated_lines = []

        for line in lines:
            updated_line = line
            
            # If context is provided, only update if context matches
            if context and context.strip() not in line:
                updated_lines.append(updated_line)
                continue

            # Replace port patterns
            port_patterns = [
                (rf'\bport\s*[:=]\s*{old_port}\b', f'port = {new_port}'),
                (rf'\bPORT\s*[:=]\s*{old_port}\b', f'PORT = {new_port}'),
                (rf'\blisten\s*[:=]\s*{old_port}\b', f'listen = {new_port}'),
                (rf'\bLISTEN\s*[:=]\s*{old_port}\b', f'LISTEN = {new_port}'),
                (rf'\bserver\.port\s*[:=]\s*{old_port}\b', f'server.port = {new_port}'),
                (rf'"port":\s*{old_port}', f'"port": {new_port}'),
                (rf"'port':\s*{old_port}", f"'port': {new_port}"),
                (rf'port\s*=\s*{old_port}', f'port = {new_port}'),
                (rf'PORT\s*=\s*{old_port}', f'PORT = {new_port}'),
                (rf'listen\s+{old_port}', f'listen {new_port}'),
                (rf'Listen\s+{old_port}', f'Listen {new_port}'),
                (rf'-\s*{old_port}:', f'- {new_port}:'),
                (rf'ports:\s*["\']?{old_port}:', f'ports: "{new_port}:'),
            ]

            for pattern, replacement in port_patterns:
                if re.search(pattern, updated_line, re.IGNORECASE):
                    updated_line = re.sub(pattern, replacement, updated_line, flags=re.IGNORECASE)
                    changes += 1

            updated_lines.append(updated_line)

        return '\n'.join(updated_lines), changes

    def batch_update_ports(self, updates: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Update multiple ports in multiple files."""
        results = {
            'success': True,
            'total_files': len(updates),
            'successful_updates': 0,
            'failed_updates': 0,
            'details': []
        }

        for update in updates:
            file_path = update['file_path']
            old_port = update['old_port']
            new_port = update['new_port']
            context = update.get('context')

            result = self.update_port_in_file(file_path, old_port, new_port, context)
            results['details'].append(result)

            if result['success']:
                results['successful_updates'] += 1
            else:
                results['failed_updates'] += 1
                results['success'] = False

        return results

    def validate_file_changes(self, file_path: str) -> Dict[str, Any]:
        """Validate that file changes are correct."""
        validation = {
            'valid': True,
            'syntax_errors': [],
            'warnings': []
        }

        try:
            # Check file extension for syntax validation
            file_ext = Path(file_path).suffix.lower()
            
            if file_ext == '.json':
                with open(file_path, 'r', encoding='utf-8') as f:
                    json.load(f)  # This will raise an exception if JSON is invalid
            elif file_ext in ['.yaml', '.yml']:
                # Basic YAML validation could be added here
                pass
            elif file_ext == '.py':
                # Basic Python syntax check
                with open(file_path, 'r', encoding='utf-8') as f:
                    compile(f.read(), file_path, 'exec')
                    
        except json.JSONDecodeError as e:
            validation['valid'] = False
            validation['syntax_errors'].append(f"JSON syntax error: {e}")
        except SyntaxError as e:
            validation['valid'] = False
            validation['syntax_errors'].append(f"Python syntax error: {e}")
        except Exception as e:
            validation['warnings'].append(f"Could not validate file: {e}")

        return validation

def update_ports_in_files(updates: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Update ports in multiple files."""
    updater = FileUpdater()
    return updater.batch_update_ports(updates)

def update_single_file_port(file_path: str, old_port: int, new_port: int, context: str = None) -> Dict[str, Any]:
    """Update a port in a single file."""
    updater = FileUpdater()
    return updater.update_port_in_file(file_path, old_port, new_port, context)
