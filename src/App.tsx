import { Sidebar } from './components/Sidebar'
import { ChatInterface } from './components/ChatInterface'
import { useConversations } from './hooks/useConversations'

function App() {
  const {
    conversations,
    activeId,
    activeConversation,
    setActiveId,
    createConversation,
    deleteConversation,
    updateMessages,
  } = useConversations()

  return (
    <div className="flex h-screen">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNew={createConversation}
        onDelete={deleteConversation}
      />
      <ChatInterface
        conversation={activeConversation}
        onUpdateMessages={updateMessages}
      />
    </div>
  )
}

export default App
