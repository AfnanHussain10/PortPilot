import pytest
from backend.db.config_manager import ConfigManager
from backend.agent.tools.assign_port import find_free_port, assign_port_to_project
from backend.agent.tools.scan_ports import is_port_open
import socket

@pytest.fixture
def config_manager():
    # Use a test database
    test_db = 'test_port_db.json'
    cm = ConfigManager(db_path=test_db)
    # Clear the database before each test
    cm.projects.truncate()
    return cm

def test_config_manager(config_manager):
    project_name = 'test_project'
    port = 9999
    
    # Test set_project
    config_manager.set_project(project_name, port)
    project = config_manager.get_project(project_name)
    assert project['port'] == port
    assert 'last_used' in project
    
    # Test remove_project
    config_manager.remove_project(project_name)
    assert config_manager.get_project(project_name) is None

def test_find_free_port():
    # Find a free port starting from a high number to avoid conflicts
    port = find_free_port(start_port=50000, end_port=50100)
    assert port is not None
    assert not is_port_open(port)

def test_assign_port_to_project(config_manager):
    project_name = 'test_project'
    port = assign_port_to_project(project_name, start_port=50000, end_port=50100, config=config_manager)
    assert port is not None
    project = config_manager.get_project(project_name)
    assert project['port'] == port

def test_is_port_open():
    # Test with a port that is likely closed
    closed_port = 54321
    assert not is_port_open(closed_port)
    
    # Test with a port that we open temporarily
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.bind(('localhost', closed_port))
    s.listen(1)
    assert is_port_open(closed_port)
    s.close()
    assert not is_port_open(closed_port)