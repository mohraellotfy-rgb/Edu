"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Plus } from "lucide-react"

import { useToast } from "@/components/ui/use-toast"
import { NewMessageModal } from "@/components/dashboard/new-message-modal"

const conversations = [
  {
    teacher: "Mr. James Wilson",
    subject: "Algebra II",
    lastMessage: "Emily is doing great in class. Her quiz scores have improved.",
    time: "2 hours ago",
    unread: true,
    initials: "JW",
  },
  {
    teacher: "Dr. Priya Patel",
    subject: "Physics",
    lastMessage: "Please ensure Emily brings her lab coat next Thursday.",
    time: "1 day ago",
    unread: false,
    initials: "PP",
  },
  {
    teacher: "Mrs. Diana Ross",
    subject: "Chemistry",
    lastMessage: "I noticed Emily might need some extra help with titration concepts.",
    time: "3 days ago",
    unread: false,
    initials: "DR",
  },
  {
    teacher: "Ms. Lisa Brown",
    subject: "English",
    lastMessage: "Emily's essay was well-written. Keep encouraging her reading!",
    time: "5 days ago",
    unread: false,
    initials: "LB",
  },
]

const initialMessages = [
  { from: "teacher", text: "Hi Mr. Chen, I wanted to update you on Emily's progress in Algebra II.", time: "Feb 7, 10:30 AM" },
  { from: "teacher", text: "Her recent quiz scores have shown significant improvement. She scored 92 on Quiz 1 and 85 on Quiz 2.", time: "Feb 7, 10:31 AM" },
  { from: "parent", text: "That's wonderful to hear! She has been putting in extra study time at home.", time: "Feb 7, 11:15 AM" },
  { from: "teacher", text: "It shows! Emily is doing great in class. Her quiz scores have improved.", time: "Feb 8, 9:00 AM" },
  { from: "teacher", text: "I'd suggest continuing with practice problems for the upcoming midterm.", time: "Feb 8, 9:01 AM" },
]

export default function ParentMessagesPage() {
  const [message, setMessage] = useState("")
  const [convos, setConvos] = useState([...conversations].map((c, i) => ({ ...c, id: `init-${i}` })))
  const [activeId, setActiveId] = useState("init-0")
  const [threads, setThreads] = useState<Record<string, { from: string, text: string, time: string }[]>>({
    "init-0": initialMessages
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const activeConvo = convos.find(c => c.id === activeId) || convos[0]
  const activeMessages = threads[activeId] || []

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [activeMessages])

  const handleSend = () => {
    if (!message.trim()) return

    const now = new Date()
    const timeString = `${now.toLocaleString('default', { month: 'short' })} ${now.getDate()}, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`

    const newMsg = { from: "parent", text: message, time: timeString }
    
    setThreads((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] || []), newMsg]
    }))

    setConvos(prev => prev.map(c => 
      c.id === activeId ? { ...c, lastMessage: message, time: "Just now", unread: false } : c
    ))

    setMessage("")
  }

  const handleNewMessage = (data: { teacherId: string, teacherName: string, teacherInitials: string, subject: string, message: string }) => {
    const newConvoId = `new-${Date.now()}`
    const timeString = "Just now"
    
    const newConvo = {
      id: newConvoId,
      teacher: data.teacherName,
      subject: data.subject,
      lastMessage: data.message,
      time: timeString,
      unread: false,
      initials: data.teacherInitials,
    }
    
    const newMsg = { from: "parent", text: data.message, time: timeString }
    
    setConvos([newConvo, ...convos])
    setThreads(prev => ({ ...prev, [newConvoId]: [newMsg] }))
    setActiveId(newConvoId)
    setIsModalOpen(false)
    
    toast({
      title: "Message Sent",
      description: "Your new conversation has started successfully.",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Teacher Communication</h1>
          <p className="text-sm text-muted-foreground">Message your child{"'"}s teachers</p>
        </div>
        <Button className="gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Message
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Conversation List */}
        <div className="flex flex-col gap-2 lg:col-span-2 overflow-y-auto max-h-[600px] pr-2">
          {convos.map((c) => (
            <Card
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`cursor-pointer border-border/50 transition-colors hover:bg-muted/50 ${activeId === c.id ? "ring-2 ring-primary" : ""}`}
            >
              <CardContent className="flex items-center gap-3 p-4">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">{c.initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground truncate">{c.teacher}</p>
                    {c.unread && <Badge className="bg-primary text-primary-foreground h-5 text-xs ml-2 shrink-0">New</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{c.subject}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.lastMessage}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Message Thread */}
        <Card className="border-border/50 lg:col-span-3 flex flex-col h-[600px]">
          {activeConvo ? (
            <>
              <CardHeader className="border-b border-border/50 pb-4 shrink-0">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">{activeConvo.initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-base font-semibold text-foreground">{activeConvo.teacher}</CardTitle>
                    <p className="text-xs text-muted-foreground">{activeConvo.subject}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col flex-1 p-4 overflow-hidden">
                <div className="flex flex-col gap-3 overflow-y-auto flex-1 pb-4 pr-2">
                  {activeMessages.map((m, i) => (
                    <div key={i} className={`flex ${m.from === "parent" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[80%] rounded-lg p-3 ${m.from === "parent" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                        <p className="text-sm break-words whitespace-pre-wrap">{m.text}</p>
                        <p className={`mt-1 text-xs ${m.from === "parent" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{m.time}</p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="flex items-end gap-2 border-t border-border/50 pt-4 mt-auto">
                  <Textarea
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        handleSend()
                      }
                    }}
                    className="min-h-[60px] max-h-[120px] resize-none"
                  />
                  <Button size="icon" className="shrink-0 h-auto self-stretch w-14" onClick={handleSend}>
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground">
              <p>Select a conversation or start a new message</p>
            </div>
          )}
        </Card>
      </div>

      <NewMessageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSend={handleNewMessage}
      />
    </div>
  )
}
