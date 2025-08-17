import React, { useState } from 'react'
import { AuthForm } from './components/AuthForm'
import { ChatSidebar } from './components/ChatSidebar'
import { ChatInterface } from './components/ChatInterface'
import { 
  useAuthenticationStatus, 
  useUserData, 
  useSignInEmailPassword, 
  useSignUpEmailPassword, 
  useSignOut 
} from '@nhost/react'
import { useChat } from './hooks/useChat'

function App() {
  const { isAuthenticated, isLoading: authLoading } = useAuthenticationStatus()
  const user = useUserData()

  const { signInEmailPassword, isLoading: loginLoading, error: loginError } = useSignInEmailPassword()
  const { signUpEmailPassword, isLoading: signupLoading, error: signupError } = useSignUpEmailPassword()
  const { signOut } = useSignOut()

  const {
    chats,
    activeChat,
    messages,
    loading: chatLoading,
    error: chatError,
    selectChat,
    createChat,
    sendMessage,
    deleteChat
  } = useChat(user?.id || null)

  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <AuthForm
        onLogin={(email, password) => signInEmailPassword(email, password)}
        onSignup={(email, password, displayName) =>
          signUpEmailPassword(email, password, { displayName })
        }
        loading={loginLoading || signupLoading}
        error={loginError?.message || signupError?.message || null}
      />
    )
  }

  return (
    <div className="h-screen flex bg-gray-50">
      <ChatSidebar
        chats={chats}
        activeChat={activeChat}
        onSelectChat={selectChat}
        onCreateChat={createChat}
        onDeleteChat={deleteChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onLogout={signOut}
      />

      <div className="flex-1 lg:ml-0">
        <ChatInterface
          activeChat={activeChat}
          messages={messages}
          onSendMessage={sendMessage}
          loading={chatLoading}
        />
        
        {chatError && (
          <div className="fixed bottom-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
            {chatError}
          </div>
        )}
      </div>
    </div>
  )
}

export default App