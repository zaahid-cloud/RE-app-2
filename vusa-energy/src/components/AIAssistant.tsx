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
import { MessageSquare, Send, Sparkles, User, Bot, Loader2 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useProjects } from '@/hooks/useFirebase';
import { cn } from '@/lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistant({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your VUSA Energy AI assistant. How can I help you manage your portfolio today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { projects } = useProjects();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

      const context = `
        You are an AI assistant for VUSA Energy, a renewable energy portfolio management platform.
        The current portfolio has ${projects.length} projects.
        Projects: ${projects.map(p => `${p.name} (${p.capacityMW}MW, ${p.technology}, Phase: ${p.currentPhase})`).join(', ')}.
        
        Provide helpful, professional advice and summaries. If the user asks to update something, 
        explain that you can propose the change, but they must confirm it (mocking HITL).
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `${context}\n\n${messages.map(m => `${m.role}: ${m.content}`).join('\n')}\nuser: ${userMessage}`
      });
      
      const text = result.text || "I'm sorry, I couldn't generate a response.";

      setMessages(prev => [...prev, { role: 'assistant', content: text }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error processing your request." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="h-[80vh] max-w-2xl mx-auto">
        <DrawerHeader className="border-b border-zinc-100">
          <DrawerTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            VUSA AI Assistant
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-hidden flex flex-col p-4">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4">
              {messages.map((m, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    m.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                    m.role === 'user' ? "bg-zinc-200" : "bg-emerald-100 text-emerald-600"
                  )}>
                    {m.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className={cn(
                    "p-3 rounded-2xl text-sm leading-relaxed",
                    m.role === 'user' ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-800"
                  )}>
                    {m.content}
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
            <Input 
              placeholder="Ask about your portfolio..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1"
            />
            <Button onClick={handleSend} size="icon" className="bg-emerald-600 hover:bg-emerald-700 shrink-0">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
