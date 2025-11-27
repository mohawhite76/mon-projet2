"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { messageAPI } from "@/lib/api"
import { useAuthStore } from "@/lib/store"

export default function MessagesPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push('/login')
      return
    }
    fetchConversations()
  }, [user, router])

  if (!user) {
    return null
  }

  const fetchConversations = async () => {
    try {
      const { data } = await messageAPI.getConversations()
      setConversations(data.conversations)
    } catch (error) {
      console.error('Error fetching conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded-2xl w-1/3" />
          <div className="h-96 bg-muted rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="space-y-4 mb-6">
        <h1 className="text-4xl md:text-5xl font-medium">Messages</h1>
        <p className="text-lg text-muted-foreground">Vos conversations</p>
      </div>

      <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
        {conversations.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <p className="mb-2">Aucune conversation</p>
            <p className="text-sm">
              Réservez un trajet pour commencer à discuter
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {conversations.map((conv: any) => (
              <Link
                key={conv.user.id}
                href={`/messages/${conv.user.id}`}
                className="block p-5 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <Avatar className="size-12">
                    <AvatarImage src={conv.user.avatar} alt={conv.user.first_name} />
                    <AvatarFallback>
                      {conv.user.first_name[0]}{conv.user.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium truncate">
                        {conv.user.first_name} {conv.user.last_name}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-primary text-primary-foreground text-xs px-2.5 py-1 rounded-full ml-2 font-medium">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate mb-1">
                      {conv.lastMessage.content}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(conv.lastMessage.created_at).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
