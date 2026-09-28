import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Send, ArrowLeft, MessageSquare, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read: boolean;
  booking_id?: string | null;
  job_id?: string | null;
}

interface Conversation {
  partnerId: string;
  partnerName: string;
  lastMessage: Message;
  unreadCount: number;
}

const sb = supabase as any;

interface ChatPanelProps {
  emptyDescription?: string;
}

const ChatPanel = ({ emptyDescription = "Vos échanges apparaîtront ici." }: ChatPanelProps) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activePartner, setActivePartner] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Fetch all conversations
  const fetchConversations = useCallback(async () => {
    if (!user) return;
    const { data } = await sb
      .from("messages")
      .select("*")
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .order("created_at", { ascending: false })
      .limit(200);

    const msgs: Message[] = data || [];
    const partnerMap = new Map<string, { msgs: Message[]; unread: number }>();

    msgs.forEach((m) => {
      const partnerId = m.sender_id === user.id ? m.receiver_id : m.sender_id;
      if (!partnerMap.has(partnerId)) {
        partnerMap.set(partnerId, { msgs: [], unread: 0 });
      }
      partnerMap.get(partnerId)!.msgs.push(m);
      if (!m.read && m.receiver_id === user.id) {
        partnerMap.get(partnerId)!.unread++;
      }
    });

    // Fetch partner names
    const partnerIds = Array.from(partnerMap.keys());
    let profileMap = new Map<string, string>();
    if (partnerIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, full_name")
        .in("user_id", partnerIds);
      (profiles || []).forEach((p: any) => {
        profileMap.set(p.user_id, p.full_name || "Utilisateur");
      });
    }

    const convos: Conversation[] = partnerIds.map((pid) => {
      const entry = partnerMap.get(pid)!;
      return {
        partnerId: pid,
        partnerName: profileMap.get(pid) || "Utilisateur",
        lastMessage: entry.msgs[0],
        unreadCount: entry.unread,
      };
    });

    convos.sort((a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime());
    setConversations(convos);
    setLoading(false);
  }, [user]);

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async () => {
    if (!user || !activePartner) return;
    const { data } = await sb
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${activePartner}),and(sender_id.eq.${activePartner},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true })
      .limit(100);

    setMessages(data || []);

    // Mark unread messages as read
    const unreadIds = (data || [])
      .filter((m: Message) => !m.read && m.receiver_id === user.id)
      .map((m: Message) => m.id);
    if (unreadIds.length > 0) {
      await sb.from("messages").update({ read: true }).in("id", unreadIds);
      fetchConversations(); // refresh unread counts
    }
  }, [user, activePartner, fetchConversations]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (activePartner) {
      fetchMessages();
      inputRef.current?.focus();
    }
  }, [activePartner, fetchMessages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Real-time subscription
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("chat-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload: any) => {
          const msg = payload.new as Message;
          if (msg.sender_id === user.id || msg.receiver_id === user.id) {
            // If in active conversation, add message
            if (
              activePartner &&
              (msg.sender_id === activePartner || msg.receiver_id === activePartner)
            ) {
              setMessages((prev) => [...prev, msg]);
              // Mark as read if we're the receiver
              if (msg.receiver_id === user.id) {
                sb.from("messages").update({ read: true }).eq("id", msg.id);
              }
            }
            fetchConversations();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, activePartner, fetchConversations]);

  const handleSend = async () => {
    if (!newMessage.trim() || !user || !activePartner || sending) return;
    setSending(true);
    await sb.from("messages").insert({
      sender_id: user.id,
      receiver_id: activePartner,
      content: newMessage.trim(),
    });
    setNewMessage("");
    setSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeConvo = conversations.find((c) => c.partnerId === activePartner);

  // Conversation list view
  if (!activePartner) {
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-3xl font-bold text-foreground">Messages</h1>
        {loading ? (
          <div className="bg-card rounded-xl border border-border p-12 text-center">
            <p className="text-muted-foreground animate-pulse">Chargement...</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-card rounded-xl border border-border p-12 text-center">
            <MessageSquare size={40} className="mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">Aucune conversation pour le moment.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {emptyDescription}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {conversations.map((c) => (
              <button
                key={c.partnerId}
                onClick={() => setActivePartner(c.partnerId)}
                className="w-full bg-card rounded-xl border border-border p-4 flex items-center gap-3 hover:bg-muted/40 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-foreground text-sm truncate">
                      {c.partnerName}
                    </p>
                    <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                      {formatTime(c.lastMessage.created_at)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate mt-0.5">
                    {c.lastMessage.sender_id === user?.id ? "Vous : " : ""}
                    {c.lastMessage.content}
                  </p>
                </div>
                {c.unreadCount > 0 && (
                  <span className="bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                    {c.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Active chat view
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] lg:h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <button
          onClick={() => setActivePartner(null)}
          className="p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
          <User size={16} className="text-primary" />
        </div>
        <div>
          <p className="font-semibold text-foreground text-sm">
            {activeConvo?.partnerName || "Conversation"}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 min-h-0">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-muted-foreground">
              Début de la conversation
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.sender_id === user?.id;
            return (
              <div
                key={m.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                    isMine
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                  <p
                    className={`text-[10px] mt-1 ${
                      isMine ? "text-primary-foreground/60" : "text-muted-foreground"
                    }`}
                  >
                    {new Date(m.created_at).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border pt-3 flex gap-2">
        <Input
          ref={inputRef}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Écrivez votre message..."
          className="flex-1"
          disabled={sending}
        />
        <Button
          onClick={handleSend}
          disabled={!newMessage.trim() || sending}
          size="icon"
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg"
        >
          <Send size={16} />
        </Button>
      </div>
    </div>
  );
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "À l'instant";
  if (diffMins < 60) return `${diffMins}min`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}j`;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default ChatPanel;
