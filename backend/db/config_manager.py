from tinydb import TinyDB, Query
from datetime import datetime

class ConfigManager:
    def __init__(self, db_path='port_db.json'):
        self.db = TinyDB(db_path)
        self.projects = self.db.table('projects')

    def get_project(self, project_name):
        Project = Query()
        result = self.projects.get(Project.name == project_name)
        return result

    def set_project_port(self, project_name, port, last_used=None):
        if last_used is None:
            last_used = datetime.now().isoformat()
        Project = Query()
        if self.projects.contains(Project.name == project_name):
            self.projects.update({'port': port, 'last_used': last_used}, Project.name == project_name)
        else:
            self.projects.insert({'name': project_name, 'port': port, 'last_used': last_used})

    def remove_project(self, project_name):
        Project = Query()
        self.projects.remove(Project.name == project_name)

    def get_all_projects(self):
        return self.projects.all()