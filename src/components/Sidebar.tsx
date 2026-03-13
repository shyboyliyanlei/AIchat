import { useState } from 'react'
import type { Conversation } from '../types'

interface Props {
  conversations: Conversation[]
  activeId: string
  onSelect: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
}

export function Sidebar({ conversations, activeId, onSelect, onNew, onDelete }: Props) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    setPendingDeleteId(id)
  }

  const confirmDelete = () => {
    if (pendingDeleteId) onDelete(pendingDeleteId)
    setPendingDeleteId(null)
  }

  return (
    <aside className="w-60 flex-shrink-0 bg-[#1a1a1a] text-white flex flex-col h-screen">
      {/* New chat button */}
      <div className="p-3">
        <button
          onClick={onNew}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-white/20
                     hover:bg-white/10 transition-colors text-sm font-medium"
        >
          <span className="text-lg leading-none">+</span>
          新建对话
        </button>
      </div>

      {/* Recent label */}
      <div className="px-3 pb-1">
        <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Recent</span>
      </div>

      {/* Conversation list */}
      <nav className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {conversations.map(conv => (
          <div
            key={conv.id}
            onClick={() => onSelect(conv.id)}
            className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer
                        text-sm transition-colors ${
                          conv.id === activeId
                            ? 'bg-white/20 text-white'
                            : 'text-gray-300 hover:bg-white/10'
                        }`}
          >
            <span className="truncate flex-1">{conv.title}</span>
            <button
              onClick={e => handleDeleteClick(e, conv.id)}
              className="opacity-0 group-hover:opacity-100 ml-1 text-gray-400
                         hover:text-red-400 transition-opacity flex-shrink-0"
              title="删除"
            >
              🗑
            </button>
          </div>
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-white/10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-500 flex-shrink-0 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-gray-400 to-gray-600" />
        </div>
        <span className="text-sm text-gray-300 truncate">jerrys</span>
      </div>
      {/* Delete confirmation modal */}
      {pendingDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl px-6 py-5 w-72 text-center">
            <p className="text-gray-800 font-medium mb-1">删除对话</p>
            <p className="text-gray-500 text-sm mb-5">确定要删除这条对话记录吗？</p>
            <div className="flex gap-3">
              <button
                onClick={() => setPendingDeleteId(null)}
                className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-600
                           hover:bg-gray-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 py-2 rounded-lg bg-red-500 text-white text-sm font-medium
                           hover:bg-red-600 transition-colors"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
