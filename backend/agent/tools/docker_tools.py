import docker

def get_docker_client():
    try:
        return docker.from_env()
    except Exception as e:
        print(f"Failed to connect to Docker: {e}")
        raise e

def list_containers():
    try:
        client = get_docker_client()
        containers = client.containers.list(all=True)
        container_info = []
        for container in containers:
            try:
                ports = container.attrs.get('HostConfig', {}).get('PortBindings', {})
                mapped_ports = {}
                if ports:
                    for k, v in ports.items():
                        try:
                            container_port = int(k.split('/')[0])
                            host_port = v[0]['HostPort'] if v and len(v) > 0 and 'HostPort' in v[0] else None
                            mapped_ports[container_port] = host_port
                        except (ValueError, KeyError, IndexError, TypeError):
                            # Skip invalid port mappings
                            continue
                
                container_info.append({
                    'id': container.id,
                    'name': container.name,
                    'image': container.image.tags[0] if container.image.tags else 'unknown',
                    'status': container.status,
                    'ports': mapped_ports
                })
            except Exception as e:
                # Skip containers that can't be processed
                print(f"Error processing container {container.id}: {e}")
                continue
        return container_info
    except Exception as e:
        print(f"Docker error: {e}")
        return []

def get_container_by_port(port):
    containers = list_containers()
    for container in containers:
        for container_port, host_port in container['ports'].items():
            if host_port and int(host_port) == port:
                return container
    return None

def stop_container(container_id):
    try:
        client = get_docker_client()
        container = client.containers.get(container_id)
        container.stop()
        return True
    except docker.errors.NotFound:
        return False
    except docker.errors.APIError as e:
        print(f"Docker API error: {e}")
        return False
    except Exception as e:
        print(f"Error stopping container {container_id}: {e}")
        return False