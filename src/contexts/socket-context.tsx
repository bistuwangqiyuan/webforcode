'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useSession } from 'next-auth/react';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  joinProject: (projectId: string) => void;
  leaveProject: (projectId: string) => void;
  sendCodeChange: (projectId: string, filePath: string, content: string) => void;
  sendCursorPosition: (projectId: string, filePath: string, position: any) => void;
  sendChatMessage: (projectId: string, message: string) => void;
  onCodeChange: (callback: (data: any) => void) => void;
  onCursorPosition: (callback: (data: any) => void) => void;
  onChatMessage: (callback: (data: any) => void) => void;
  onUserJoin: (callback: (data: any) => void) => void;
  onUserLeave: (callback: (data: any) => void) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) {
      const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
        auth: {
          userId: session.user.id,
          userEmail: session.user.email,
          userName: session.user.name,
        },
        transports: ['websocket'],
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [session]);

  const joinProject = (projectId: string) => {
    if (socket) {
      socket.emit('join_project', { projectId });
    }
  };

  const leaveProject = (projectId: string) => {
    if (socket) {
      socket.emit('leave_project', { projectId });
    }
  };

  const sendCodeChange = (projectId: string, filePath: string, content: string) => {
    if (socket) {
      socket.emit('code_change', {
        projectId,
        filePath,
        content,
        timestamp: Date.now(),
      });
    }
  };

  const sendCursorPosition = (projectId: string, filePath: string, position: any) => {
    if (socket) {
      socket.emit('cursor_position', {
        projectId,
        filePath,
        position,
        timestamp: Date.now(),
      });
    }
  };

  const sendChatMessage = (projectId: string, message: string) => {
    if (socket) {
      socket.emit('chat_message', {
        projectId,
        message,
        timestamp: Date.now(),
      });
    }
  };

  const onCodeChange = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('code_change', callback);
    }
  };

  const onCursorPosition = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('cursor_position', callback);
    }
  };

  const onChatMessage = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('chat_message', callback);
    }
  };

  const onUserJoin = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('user_join', callback);
    }
  };

  const onUserLeave = (callback: (data: any) => void) => {
    if (socket) {
      socket.on('user_leave', callback);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    joinProject,
    leaveProject,
    sendCodeChange,
    sendCursorPosition,
    sendChatMessage,
    onCodeChange,
    onCursorPosition,
    onChatMessage,
    onUserJoin,
    onUserLeave,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}

