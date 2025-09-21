'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { useSocket } from './socket-context';
import { useNotifications } from './notification-context';

interface Project {
  id: string;
  name: string;
  description?: string;
  language: string;
  framework?: string;
  status: 'active' | 'archived' | 'deleted';
  visibility: 'private' | 'public' | 'unlisted';
  createdAt: Date;
  updatedAt: Date;
  creatorId: string;
  members: ProjectMember[];
  files: ProjectFile[];
}

interface ProjectMember {
  id: string;
  userId: string;
  role: 'owner' | 'admin' | 'developer' | 'viewer';
  joinedAt: Date;
  user: {
    id: string;
    name?: string;
    email: string;
    image?: string;
  };
}

interface ProjectFile {
  id: string;
  path: string;
  content?: string;
  language?: string;
  size?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ProjectContextType {
  currentProject: Project | null;
  projects: Project[];
  isLoading: boolean;
  setCurrentProject: (project: Project | null) => void;
  createProject: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'creatorId' | 'members' | 'files'>) => Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addMember: (projectId: string, email: string, role: ProjectMember['role']) => Promise<void>;
  removeMember: (projectId: string, userId: string) => Promise<void>;
  updateMemberRole: (projectId: string, userId: string, role: ProjectMember['role']) => Promise<void>;
  loadProjects: () => Promise<void>;
  loadProject: (id: string) => Promise<Project>;
  saveFile: (projectId: string, filePath: string, content: string) => Promise<void>;
  createFile: (projectId: string, filePath: string, content: string) => Promise<void>;
  deleteFile: (projectId: string, filePath: string) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { data: session } = useSession();
  const { socket, joinProject, leaveProject, sendCodeChange } = useSocket();
  const { addNotification } = useNotifications();

  // Load projects on mount
  useEffect(() => {
    if (session?.user) {
      loadProjects();
    }
  }, [session]);

  // Join/leave project room when current project changes
  useEffect(() => {
    if (currentProject && socket) {
      joinProject(currentProject.id);
      return () => leaveProject(currentProject.id);
    }
  }, [currentProject, socket, joinProject, leaveProject]);

  const createProject = async (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'creatorId' | 'members' | 'files'>) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create project');
      }

      const project = await response.json();
      setProjects(prev => [project, ...prev]);
      
      addNotification({
        type: 'success',
        title: '项目创建成功',
        message: `项目 "${project.name}" 已成功创建`,
      });

      return project;
    } catch (error) {
      addNotification({
        type: 'error',
        title: '项目创建失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProject = async (id: string, data: Partial<Project>) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to update project');
      }

      const updatedProject = await response.json();
      
      setProjects(prev => prev.map(p => p.id === id ? updatedProject : p));
      
      if (currentProject?.id === id) {
        setCurrentProject(updatedProject);
      }

      addNotification({
        type: 'success',
        title: '项目更新成功',
        message: `项目 "${updatedProject.name}" 已更新`,
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: '项目更新失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete project');
      }

      setProjects(prev => prev.filter(p => p.id !== id));
      
      if (currentProject?.id === id) {
        setCurrentProject(null);
      }

      addNotification({
        type: 'success',
        title: '项目删除成功',
        message: '项目已成功删除',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: '项目删除失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const addMember = async (projectId: string, email: string, role: ProjectMember['role']) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, role }),
      });

      if (!response.ok) {
        throw new Error('Failed to add member');
      }

      const updatedProject = await response.json();
      
      setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
      
      if (currentProject?.id === projectId) {
        setCurrentProject(updatedProject);
      }

      addNotification({
        type: 'success',
        title: '成员添加成功',
        message: `已邀请 ${email} 加入项目`,
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: '成员添加失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const removeMember = async (projectId: string, userId: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/members/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to remove member');
      }

      const updatedProject = await response.json();
      
      setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
      
      if (currentProject?.id === projectId) {
        setCurrentProject(updatedProject);
      }

      addNotification({
        type: 'success',
        title: '成员移除成功',
        message: '成员已从项目中移除',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: '成员移除失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const updateMemberRole = async (projectId: string, userId: string, role: ProjectMember['role']) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/members/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        throw new Error('Failed to update member role');
      }

      const updatedProject = await response.json();
      
      setProjects(prev => prev.map(p => p.id === projectId ? updatedProject : p));
      
      if (currentProject?.id === projectId) {
        setCurrentProject(updatedProject);
      }

      addNotification({
        type: 'success',
        title: '角色更新成功',
        message: '成员角色已更新',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: '角色更新失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/projects');
      if (response.ok) {
        const data = await response.json();
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProject = async (id: string) => {
    try {
      const response = await fetch(`/api/projects/${id}`);
      if (response.ok) {
        const project = await response.json();
        setCurrentProject(project);
        return project;
      }
      throw new Error('Failed to load project');
    } catch (error) {
      addNotification({
        type: 'error',
        title: '项目加载失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const saveFile = async (projectId: string, filePath: string, content: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path: filePath, content }),
      });

      if (!response.ok) {
        throw new Error('Failed to save file');
      }

      // Send real-time update
      sendCodeChange(projectId, filePath, content);
    } catch (error) {
      addNotification({
        type: 'error',
        title: '文件保存失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const createFile = async (projectId: string, filePath: string, content: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path: filePath, content }),
      });

      if (!response.ok) {
        throw new Error('Failed to create file');
      }

      const updatedProject = await response.json();
      
      if (currentProject?.id === projectId) {
        setCurrentProject(updatedProject);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: '文件创建失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const deleteFile = async (projectId: string, filePath: string) => {
    try {
      const response = await fetch(`/api/projects/${projectId}/files`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ path: filePath }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete file');
      }

      const updatedProject = await response.json();
      
      if (currentProject?.id === projectId) {
        setCurrentProject(updatedProject);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: '文件删除失败',
        message: error instanceof Error ? error.message : '未知错误',
      });
      throw error;
    }
  };

  const value: ProjectContextType = {
    currentProject,
    projects,
    isLoading,
    setCurrentProject,
    createProject,
    updateProject,
    deleteProject,
    addMember,
    removeMember,
    updateMemberRole,
    loadProjects,
    loadProject,
    saveFile,
    createFile,
    deleteFile,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

