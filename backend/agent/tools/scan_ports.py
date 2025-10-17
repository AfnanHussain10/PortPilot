import psutil
import socket

def scan_open_ports():
    connections = psutil.net_connections(kind='inet')
    ports = []
    for conn in connections:
        if conn.status == psutil.CONN_LISTEN:
            port_info = {
                'port': conn.laddr.port,
                'pid': conn.pid,
                'status': conn.status
            }
            if conn.pid:
                try:
                    proc = psutil.Process(conn.pid)
                    port_info['process_name'] = proc.name()
                except psutil.NoSuchProcess:
                    port_info['process_name'] = 'Unknown'
            else:
                port_info['process_name'] = 'System'
            ports.append(port_info)
    return ports

def is_port_open(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('localhost', port)) == 0