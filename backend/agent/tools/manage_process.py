# Process management tool

import psutil
from agent.tools.scan_ports import is_port_open, scan_open_ports

def kill_process_by_pid(pid):
    try:
        proc = psutil.Process(pid)
        proc.terminate()
        proc.wait(timeout=3)
        return True
    except psutil.NoSuchProcess:
        return False
    except Exception as e:
        raise e

def kill_process_by_port(port):
    if not is_port_open(port):
        return False
    connections = scan_open_ports()
    for conn in connections:
        if conn['port'] == port and conn['pid']:
            return kill_process_by_pid(conn['pid'])
    return False