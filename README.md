# PortPilot - AI-Powered Port Management System

PortPilot is a comprehensive port and Docker container management system with advanced AI capabilities for intelligent port discovery, conflict resolution, and automated file updates.

## 🚀 Features

### Modern Dashboard
- **Responsive Design**: Clean, modern interface built with React 19 and Tailwind CSS
- **Tabbed Navigation**: Organized into Overview, Port Discovery, Conflict Resolution, and Docker Management
- **Real-time Updates**: Live port scanning and container monitoring
- **Interactive Selection**: Multi-select capabilities for folders and containers

### AI-Powered Port Discovery
- **Intelligent Scanning**: AI agent scans selected folders for port configurations
- **Multi-format Support**: Detects ports in `.env`, `.json`, `.yaml`, `.toml`, `docker-compose.yml`, and more
- **Context Awareness**: Analyzes repository structure for better port detection
- **Confidence Scoring**: Provides confidence levels for discovered ports

### Conflict Resolution
- **Automatic Detection**: Identifies port conflicts across projects
- **Smart Suggestions**: AI suggests alternative ports based on usage patterns
- **One-click Resolution**: Update all conflicting files with a single click
- **Backup System**: Automatic backups before making changes

### Docker Integration
- **Container Management**: Start, stop, and monitor Docker containers
- **Port Mapping**: Visual representation of container port mappings
- **Conflict Detection**: Identifies port conflicts between containers and applications

## 🏗️ Architecture

### Backend (FastAPI + Python)
```
backend/
├── agent/                 # AI agent core and tools
│   ├── agent_core.py     # Main AI agent with smolagents
│   └── tools/            # Specialized tools
│       ├── folder_scanner.py    # Port discovery in folders
│       ├── conflict_resolver.py # Conflict detection and resolution
│       ├── file_updater.py      # AI-powered file updates
│       ├── scan_ports.py        # System port scanning
│       ├── docker_tools.py      # Docker container management
│       └── assign_port.py       # Port assignment
├── api/                   # REST API endpoints
│   ├── routes_ports.py   # Port management endpoints
│   ├── routes_docker.py  # Docker management endpoints
│   ├── routes_ai.py      # AI query endpoints
│   └── routes_discovery.py # Advanced discovery endpoints
├── db/                    # Database configuration
│   └── config_manager.py # TinyDB-based storage
└── main.py               # FastAPI application
```

### Frontend (React + TypeScript)
```
frontend/react-dashboard/
├── src/
│   ├── components/       # React components
│   │   ├── PortTable.tsx        # Port management table
│   │   ├── DockerTable.tsx      # Docker container table
│   │   ├── FolderSelector.tsx   # Folder selection interface
│   │   ├── PortDiscovery.tsx    # AI port discovery interface
│   │   └── ConflictResolver.tsx # Conflict resolution interface
│   ├── App.tsx          # Main application component
│   └── App.css          # Modern styling
```

### CLI Interface
```
cli/
└── portpilot_cli.py     # Command-line interface with Typer
```

## 🛠️ Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- Docker (optional)
- Ollama (for AI capabilities)

### Backend Setup
```bash
# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
# Install Node.js dependencies
cd frontend/react-dashboard
npm install

# Start the development server
npm run dev
```

### AI Setup
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the required model
ollama pull llama3.2:1b
```

## 📖 Usage

### Web Dashboard

1. **Overview Tab**: Monitor active ports and Docker containers
2. **Port Discovery Tab**: 
   - Select folders to scan
   - Choose Docker containers to analyze
   - Click "Start Discovery" to begin AI-powered scanning
3. **Conflict Resolution Tab**: 
   - Review detected port conflicts
   - Select alternative ports
   - Click "Resolve All" to update files automatically
4. **Docker Management Tab**: Manage Docker containers and their port mappings

### CLI Usage

```bash
# Scan for open ports
portpilot scan-ports

# Check specific port
portpilot check-port 8080

# Free a port
portpilot free-port 8080

# Assign port to project
portpilot assign-port my-project

# List Docker containers
portpilot list-containers

# AI query
portpilot ai-query "Find all ports used by my React app"
```

### API Endpoints

#### Port Management
- `GET /ports/scan` - Scan for open ports
- `GET /ports/check/{port}` - Check specific port
- `POST /ports/free/{port}` - Free a port
- `POST /ports/assign` - Assign port to project

#### Docker Management
- `GET /docker/list` - List containers
- `GET /docker/container/{port}` - Get container by port
- `POST /docker/stop/{container_id}` - Stop container

#### AI Discovery
- `POST /ai/discover-ports` - Discover ports in folders
- `POST /ai/resolve-conflicts` - Resolve port conflicts
- `POST /ai/analyze-repositories` - Analyze repository structures
- `POST /ai/query` - Natural language queries

## 🤖 AI Capabilities

### Port Discovery
The AI agent uses advanced pattern matching and context analysis to discover ports in:
- Configuration files (`.env`, `.json`, `.yaml`, `.toml`)
- Docker Compose files
- Package configuration files
- Application source code
- Server configuration files

### Conflict Resolution
- **Smart Detection**: Identifies conflicts across multiple projects
- **Intelligent Suggestions**: Recommends alternative ports based on:
  - Port availability
  - Usage patterns
  - Project type conventions
  - Range preferences
- **Safe Updates**: Creates backups before making changes
- **Validation**: Ensures file syntax remains valid after updates

### Repository Analysis
- **Project Type Detection**: Identifies Node.js, Python, Rust, Go, Java, PHP projects
- **Structure Analysis**: Maps project structure for better context
- **Dependency Analysis**: Analyzes package managers and dependencies

## 🔧 Configuration

### Environment Variables
```bash
# Database
PORT_DB_PATH=port_db.json

# AI Model
OLLAMA_MODEL=llama3.2:1b

# API Settings
API_HOST=0.0.0.0
API_PORT=8000
```

### Port Ranges
The system uses intelligent port ranges:
- **Development**: 8000-8999
- **Testing**: 9000-9999
- **Staging**: 10000-10999
- **Production**: 3000-7999

## 🧪 Testing

```bash
# Run backend tests
cd backend
python -m pytest tests/

# Run frontend tests
cd frontend/react-dashboard
npm test
```

## 📊 Monitoring

The dashboard provides real-time monitoring of:
- Active ports and their processes
- Docker container status and port mappings
- Port conflict detection
- AI discovery progress
- File update status

## 🔒 Security

- **Backup System**: Automatic backups before file modifications
- **Validation**: Syntax validation after file updates
- **Rollback**: Ability to restore from backups if updates fail
- **Safe Defaults**: Conservative port suggestions to avoid conflicts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the API documentation at `http://localhost:8000/docs`

## 🚀 Roadmap

- [ ] Multi-user support
- [ ] Cloud deployment options
- [ ] Advanced AI models
- [ ] Plugin system
- [ ] Real-time collaboration
- [ ] Advanced analytics and reporting
