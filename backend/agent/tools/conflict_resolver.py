from typing import List, Dict, Any, Tuple
from collections import defaultdict
import random

class ConflictResolver:
    def __init__(self):
        self.used_ports = set()
        self.port_ranges = {
            'development': (8000, 8999),
            'testing': (9000, 9999),
            'staging': (10000, 10999),
            'production': (3000, 7999)
        }

    def detect_conflicts(self, discovered_ports: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Detect port conflicts from discovered ports."""
        port_usage = defaultdict(list)
        
        # Group ports by port number
        for port_info in discovered_ports:
            port_usage[port_info['port']].append(port_info)
        
        conflicts = []
        for port, usages in port_usage.items():
            if len(usages) > 1:
                conflicts.append({
                    'port': port,
                    'files': [
                        {
                            'folder': usage['folder'],
                            'file': usage['file'],
                            'line': usage['line'],
                            'context': usage['context']
                        }
                        for usage in usages
                    ],
                    'suggestedPorts': self._suggest_alternative_ports(port, len(usages))
                })
        
        return conflicts

    def _suggest_alternative_ports(self, original_port: int, count: int) -> List[int]:
        """Suggest alternative ports for a given port."""
        suggestions = []
        
        # Try to find ports in the same range
        base_range = self._get_port_range(original_port)
        start, end = self.port_ranges.get(base_range, (8000, 8999))
        
        # Find available ports in the same range
        for port in range(start, end + 1):
            if port != original_port and port not in self.used_ports:
                suggestions.append(port)
                if len(suggestions) >= count * 2:  # Provide 2x alternatives
                    break
        
        # If not enough in the same range, try other ranges
        if len(suggestions) < count * 2:
            for range_name, (range_start, range_end) in self.port_ranges.items():
                if range_name != base_range:
                    for port in range(range_start, range_end + 1):
                        if port not in self.used_ports and port not in suggestions:
                            suggestions.append(port)
                            if len(suggestions) >= count * 3:  # Provide 3x alternatives
                                break
                    if len(suggestions) >= count * 3:
                        break
        
        # If still not enough, generate random ports in safe ranges
        while len(suggestions) < count * 2:
            port = random.randint(8000, 65535)
            if port not in self.used_ports and port not in suggestions:
                suggestions.append(port)
        
        return suggestions[:count * 2]

    def _get_port_range(self, port: int) -> str:
        """Determine which range a port belongs to."""
        for range_name, (start, end) in self.port_ranges.items():
            if start <= port <= end:
                return range_name
        return 'development'

    def resolve_conflicts(self, resolutions: Dict[int, int]) -> Dict[str, Any]:
        """Resolve port conflicts by updating files with new ports."""
        results = {
            'success': True,
            'updated_files': [],
            'errors': []
        }
        
        for old_port, new_port in resolutions.items():
            try:
                # This would integrate with the file update system
                # For now, we'll just track the changes
                results['updated_files'].append({
                    'old_port': old_port,
                    'new_port': new_port,
                    'status': 'pending'
                })
            except Exception as e:
                results['errors'].append({
                    'port': old_port,
                    'error': str(e)
                })
                results['success'] = False
        
        return results

    def validate_port_availability(self, port: int) -> bool:
        """Check if a port is available."""
        import socket
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            return s.connect_ex(('localhost', port)) != 0

    def get_port_usage_stats(self, discovered_ports: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Get statistics about port usage."""
        port_counts = defaultdict(int)
        folder_usage = defaultdict(set)
        
        for port_info in discovered_ports:
            port_counts[port_info['port']] += 1
            folder_usage[port_info['folder']].add(port_info['port'])
        
        return {
            'total_ports': len(port_counts),
            'conflicted_ports': len([count for count in port_counts.values() if count > 1]),
            'unique_ports': len([count for count in port_counts.values() if count == 1]),
            'most_used_ports': sorted(port_counts.items(), key=lambda x: x[1], reverse=True)[:10],
            'folder_port_counts': {folder: len(ports) for folder, ports in folder_usage.items()}
        }

def detect_port_conflicts(discovered_ports: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Detect port conflicts from discovered ports."""
    resolver = ConflictResolver()
    return resolver.detect_conflicts(discovered_ports)

def resolve_port_conflicts(resolutions: Dict[int, int]) -> Dict[str, Any]:
    """Resolve port conflicts by updating files."""
    resolver = ConflictResolver()
    return resolver.resolve_conflicts(resolutions)

def get_port_statistics(discovered_ports: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Get port usage statistics."""
    resolver = ConflictResolver()
    return resolver.get_port_usage_stats(discovered_ports)
