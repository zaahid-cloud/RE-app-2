import React, { useState, useRef, useEffect } from 'react';
import { 
  Drawer, 
  DrawerContent, 
  DrawerHeader, 
  DrawerTitle, 
  DrawerFooter 
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Send, Sparkles, User, Bot, Loader2, Mic, MicOff, Paperclip, Check, X } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useProjects } from '@/hooks/useFirebase';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  proposedAction?: {
    type: 'CREATE_PROJECT' | 'UPDATE_GATE' | 'ADD_NOTE';
    data: any;
  };
}

export default function AIAssistant({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your VUSA Energy AI assistant. I can help you manage projects, update gates, and analyze documents. How can I help today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { projects } = useProjects();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage = textToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

      const context = `
        You are an AI assistant for VUSA Energy.
        Current portfolio: ${projects.length} projects.
        Projects: ${projects.map(p => `${p.name} (${p.capacityMW}MW, ${p.technology}, Phase: ${p.currentPhase})`).join(', ')}.
        
        You have tools to:
        1. Create a project
        2. Update a gate
        3. Add a note
        
        If the user wants to perform an action, respond with the text AND a JSON block at the end like:
        ACTION: {"type": "CREATE_PROJECT", "data": {"name": "...", "capacityMW": 100, ...}}
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `${context}\n\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}\nuser: ${userMessage}`
      });
      
      const text = result.text || "I'm sorry, I couldn't generate a response.";
      
      // Parse action if exists
      let proposedAction = undefined;
      const actionMatch = text.match(/ACTION:\s*({.*})/);
      if (actionMatch) {
        try {
          proposedAction = JSON.parse(actionMatch[1]);
        } catch (e) {
          console.error("Failed to parse AI action", e);
        }
      }

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: text.replace(/ACTION:\s*({.*})/, '').trim(),
        proposedAction 
      }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error processing your request." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      handleSend(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const confirmAction = async (action: any, messageIndex: number) => {
    try {
      if (action.type === 'CREATE_PROJECT') {
        await addDoc(collection(db, 'projects'), {
          ...action.data,
          createdAt: new Date().toISOString()
        });
      } else if (action.type === 'UPDATE_GATE') {
        // Mocking gate update
        console.log("Updating gate", action.data);
      }

      // Log audit
      await addDoc(collection(db, 'auditLogs'), {
        userId: 'ai-assistant',
        action: action.type,
        entityType: 'AI_ACTION',
        entityId: 'ai',
        details: action.data,
        source: 'ai',
        createdAt: new Date().toISOString()
      });

      setMessages(prev => {
        const newMessages = [...prev];
        newMessages[messageIndex] = { ...newMessages[messageIndex], proposedAction: undefined, content: newMessages[messageIndex].content + "\n\n✅ Action confirmed and executed." };
        return newMessages;
      });
    } catch (e) {
      console.error("Action failed", e);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[85vh] max-w-2xl mx-auto">
        <DrawerHeader className="border-b border-zinc-100">
          <DrawerTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-500" />
              VUSA AI Assistant
            </div>
            <Badge variant="outline" className="text-[10px] font-mono">GEMINI 1.5 FLASH</Badge>
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-hidden flex flex-col p-4">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-6">
              {messages.map((m, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex gap-3 max-w-[90%]",
                    m.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                    m.role === 'user' ? "bg-zinc-200" : "bg-emerald-100 text-emerald-600"
                  )}>
                    {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className="space-y-2">
                    <div className={cn(
                      "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
                      m.role === 'user' ? "bg-emerald-600 text-white" : "bg-white border border-zinc-100 text-zinc-800"
                    )}>
                      {m.content}
                    </div>
                    
                    {m.proposedAction && (
                      <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                          <Check className="h-3 w-3" /> Proposed Action
                        </div>
                        <div className="text-sm font-medium text-zinc-900">
                          {m.proposedAction.type.replace(/_/g, ' ')}: {m.proposedAction.data.name || m.proposedAction.data.id}
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-emerald-600 hover:bg-emerald-700 h-8 text-xs"
                            onClick={() => confirmAction(m.proposedAction, i)}
                          >
                            Confirm & Execute
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="h-8 text-xs"
                            onClick={() => setMessages(prev => {
                              const nm = [...prev];
                              nm[i] = { ...nm[i], proposedAction: undefined };
                              return nm;
                            })}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="bg-zinc-100 p-3 rounded-2xl">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" />
                      <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </div>

        <DrawerFooter className="border-t border-zinc-100 p-4">
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-emerald-600">
              <Paperclip className="h-5 w-5" />
            </Button>
            <Input 
              placeholder="Ask about your portfolio..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-zinc-50 border-none"
            />
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleListening}
              className={cn(
                "text-zinc-400 hover:text-emerald-600",
                isListening && "text-rose-500 animate-pulse"
              )}
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button onClick={() => handleSend()} size="icon" className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
