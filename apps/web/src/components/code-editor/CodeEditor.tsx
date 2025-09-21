'use client'

import { useEffect, useRef, useState } from 'react'
import { Editor, OnMount } from '@monaco-editor/react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  Play, 
  Save, 
  Download, 
  Share, 
  Settings,
  Wand2,
  Bug,
  TestTube,
  Eye,
  MessageSquare
} from 'lucide-react'
import { useSocket } from '@/components/socket-provider'
import toast from 'react-hot-toast'

interface CodeEditorProps {
  projectId?: string
  fileId?: string
  initialCode?: string
  language?: string
  readOnly?: boolean
}

export function CodeEditor({ 
  projectId, 
  fileId, 
  initialCode = '// Welcome to CodeCollab!\n// Start typing your code here...\n\nfunction hello() {\n  console.log("Hello, World!");\n}\n\nhello();', 
  language = 'javascript',
  readOnly = false 
}: CodeEditorProps) {
  const { theme } = useTheme()
  const { socket } = useSocket()
  const editorRef = useRef<any>(null)
  const [code, setCode] = useState(initialCode)
  const [isConnected, setIsConnected] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState('code')
  const [output, setOutput] = useState('')
  const [errors, setErrors] = useState<any[]>([])

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor

    // Configure editor options
    editor.updateOptions({
      minimap: { enabled: false },
      fontSize: 14,
      lineHeight: 20,
      padding: { top: 16, bottom: 16 },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      wordWrap: 'on',
      formatOnPaste: true,
      formatOnType: true,
    })

    // Set up real-time collaboration
    if (socket && projectId) {
      socket.emit('join-project', projectId)
      setIsConnected(true)

      // Listen for code changes from other users
      socket.on('code-change', (data) => {
        if (data.userId !== socket.id && data.fileId === fileId) {
          // Apply remote changes
          editor.executeEdits('remote-change', data.changes)
        }
      })

      // Listen for cursor positions
      socket.on('cursor-position', (data) => {
        if (data.userId !== socket.id && data.fileId === fileId) {
          // Show other users' cursors
          console.log('Remote cursor position:', data.position)
        }
      })
    }

    // Set up local change tracking
    editor.onDidChangeModelContent(() => {
      const newCode = editor.getValue()
      setCode(newCode)

      // Emit changes to other users
      if (socket && projectId && fileId) {
        const changes = editor.getModel()?.getChangesInRange({
          startLineNumber: 1,
          startColumn: 1,
          endLineNumber: editor.getModel()?.getLineCount() || 1,
          endColumn: editor.getModel()?.getLineMaxColumn(editor.getModel()?.getLineCount() || 1) || 1,
        }) || []

        socket.emit('code-change', {
          projectId,
          fileId,
          changes,
          version: Date.now(),
        })
      }
    })

    // Set up cursor position tracking
    editor.onDidChangeCursorPosition((e) => {
      if (socket && projectId && fileId) {
        socket.emit('cursor-position', {
          projectId,
          fileId,
          position: {
            line: e.position.lineNumber,
            column: e.position.column,
          },
        })
      }
    })
  }

  const handleRunCode = async () => {
    try {
      setOutput('Running code...')
      
      // In a real implementation, this would send the code to a sandboxed environment
      // For demo purposes, we'll simulate execution
      setTimeout(() => {
        setOutput(`Output:\nHello, World!\n\nExecution completed successfully.`)
        setErrors([])
      }, 1000)
    } catch (error) {
      setOutput(`Error: ${error}`)
    }
  }

  const handleSaveCode = async () => {
    try {
      // In a real implementation, this would save to the database
      toast.success('Code saved successfully')
    } catch (error) {
      toast.error('Failed to save code')
    }
  }

  const handleGenerateCode = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code or a description')
      return
    }

    setIsGenerating(true)
    try {
      // In a real implementation, this would call the AI service
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: code,
          language,
          context: 'Code generation request',
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setCode(result.data.code)
        toast.success('Code generated successfully!')
      } else {
        toast.error('Failed to generate code')
      }
    } catch (error) {
      toast.error('Failed to generate code')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDebugCode = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code to debug')
      return
    }

    try {
      const response = await fetch('/api/ai/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setErrors(result.data.issues || [])
        setActiveTab('debug')
        toast.success('Code analysis completed!')
      } else {
        toast.error('Failed to analyze code')
      }
    } catch (error) {
      toast.error('Failed to analyze code')
    }
  }

  const handleGenerateTests = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code to generate tests for')
      return
    }

    try {
      const response = await fetch('/api/ai/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          language,
        }),
      })

      const result = await response.json()
      
      if (result.success) {
        setCode(result.data.tests)
        toast.success('Tests generated successfully!')
      } else {
        toast.error('Failed to generate tests')
      }
    } catch (error) {
      toast.error('Failed to generate tests')
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-background">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{language}</Badge>
          {isConnected && (
            <Badge variant="outline" className="text-green-600">
              Connected
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateCode}
            disabled={isGenerating}
          >
            <Wand2 className="h-4 w-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Generate'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleDebugCode}
          >
            <Bug className="h-4 w-4 mr-2" />
            Debug
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerateTests}
          >
            <TestTube className="h-4 w-4 mr-2" />
            Tests
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleRunCode}
          >
            <Play className="h-4 w-4 mr-2" />
            Run
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleSaveCode}
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        <div className="flex-1 flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="code">Code</TabsTrigger>
              <TabsTrigger value="output">Output</TabsTrigger>
              <TabsTrigger value="debug">Debug</TabsTrigger>
              <TabsTrigger value="chat">Chat</TabsTrigger>
            </TabsList>

            <TabsContent value="code" className="flex-1 m-0">
              <Editor
                height="100%"
                defaultLanguage={language}
                value={code}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                onMount={handleEditorDidMount}
                options={{
                  readOnly,
                  automaticLayout: true,
                  wordWrap: 'on',
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineHeight: 20,
                }}
              />
            </TabsContent>

            <TabsContent value="output" className="flex-1 m-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Output</CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded">
                    {output || 'No output yet. Click "Run" to execute your code.'}
                  </pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="debug" className="flex-1 m-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Debug Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  {errors.length > 0 ? (
                    <div className="space-y-2">
                      {errors.map((error, index) => (
                        <div
                          key={index}
                          className={`p-3 rounded border ${
                            error.severity === 'high'
                              ? 'border-red-500 bg-red-50 dark:bg-red-950'
                              : error.severity === 'medium'
                              ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950'
                              : 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <Badge
                              variant={
                                error.severity === 'high'
                                  ? 'destructive'
                                  : error.severity === 'medium'
                                  ? 'secondary'
                                  : 'outline'
                              }
                            >
                              {error.severity}
                            </Badge>
                            <span className="font-medium">Line {error.line}</span>
                          </div>
                          <p className="text-sm">{error.message}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      No issues found. Click "Debug" to analyze your code.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="chat" className="flex-1 m-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>AI Assistant</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Chat with AI about your code, ask questions, or get help with debugging.
                  </p>
                  <div className="mt-4 p-4 border rounded-lg bg-muted">
                    <p className="text-sm">
                      💡 <strong>Try asking:</strong>
                    </p>
                    <ul className="text-sm mt-2 space-y-1 text-muted-foreground">
                      <li>• "Explain this function"</li>
                      <li>• "How can I optimize this code?"</li>
                      <li>• "What's wrong with this implementation?"</li>
                      <li>• "Generate unit tests for this function"</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

