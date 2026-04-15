import { useState, useRef, useEffect } from "react";
import { MathMessage } from "@/src/components/MathMessage";
import { ImageUploader } from "@/src/components/ImageUploader";
import { chatWithTutor, Message } from "@/src/services/gemini";
import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { ScrollArea } from "@/src/components/ui/scroll-area";
import { Card } from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Send, Sparkles, GraduationCap, RefreshCw } from "lucide-react";
import { Toaster } from "@/src/components/ui/sonner";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: "Hello! I'm your Socratic math tutor. I'm here to help you understand math, not just solve it for you. \n\nFeel free to upload a photo of a problem you're working on, or just type it out. What shall we look at today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() && !selectedImage) return;

    const userMessage: Message = {
      role: "user",
      content: input || "I've uploaded a problem. Can you help me with the first step?",
      image: selectedImage || undefined,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const response = await chatWithTutor([...messages, userMessage]);
      setMessages((prev) => [...prev, { role: "model", content: response || "I'm sorry, I couldn't process that. Let's try again." }]);
    } catch (error) {
      console.error(error);
      toast.error("I hit a little snag. Could you try asking that again?");
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([
      {
        role: "model",
        content: "Hello! I'm your Socratic math tutor. I'm here to help you understand math, not just solve it for you. \n\nFeel free to upload a photo of a problem you're working on, or just type it out. What shall we look at today?",
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <Toaster position="top-center" />
      
      {/* Header */}
      <header className="px-[60px] pt-[40px] pb-[20px] flex items-baseline justify-between border-b border-border">
        <div className="logo font-serif italic text-[28px] tracking-[-0.5px]">Socrates</div>
        <div className="session-meta text-[11px] uppercase tracking-[2px] opacity-60">
          Calculus II • Integration by Substitution • Step {Math.floor(messages.length / 2) + 1}
        </div>
        <Button variant="ghost" size="sm" onClick={resetChat} className="text-[11px] uppercase tracking-[1px] opacity-60 hover:opacity-100">
          <RefreshCw className="h-3 w-3 mr-2" />
          New Session
        </Button>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_450px] px-[60px] py-[40px] gap-[60px] overflow-hidden">
        {/* Workspace (Left) */}
        <section className="workspace flex flex-col gap-6 overflow-y-auto pr-4">
          <div className="editorial-card relative">
            <span className="editorial-label">The Challenge</span>
            <div className="flex flex-col gap-4">
              {messages.filter(m => m.role === 'user' && m.image).map((m, i) => (
                <img key={i} src={m.image} alt="Problem" className="w-full h-auto max-h-[300px] object-contain border-b border-dashed border-border pb-4" referrerPolicy="no-referrer" />
              ))}
              {!messages.some(m => m.role === 'user' && m.image) && (
                <div className="text-3xl font-serif py-5 border-b border-dashed border-border opacity-30 italic">
                  Upload a problem to begin...
                </div>
              )}
            </div>
            
            <div className="mt-6 flex items-center gap-3">
              {[1, 2, 3, 4].map((step) => (
                <div 
                  key={step} 
                  className={cn(
                    "w-1.5 h-1.5 rounded-full transition-all",
                    step === Math.floor(messages.length / 2) + 1 ? "bg-secondary scale-150" : "bg-border"
                  )} 
                />
              ))}
              <span className="text-[12px] ml-2 opacity-60 font-serif italic">
                {messages.length <= 1 ? "Awaiting problem" : "Guiding through the solution"}
              </span>
            </div>
          </div>

          <div className="opacity-40 font-serif italic text-[15px] mt-5 border-l-2 border-accent pl-5">
            "Focus not on the answer, but on the pattern hidden within the parts."
          </div>
        </section>

        {/* Dialogue (Right) */}
        <section className="editorial-dialogue flex flex-col justify-between overflow-hidden">
          <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
            <div className="flex flex-col gap-8 pb-6">
              <AnimatePresence initial={false}>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col gap-2"
                  >
                    <div className={cn(
                      "font-serif",
                      msg.role === "model" ? "text-xl leading-relaxed text-[#4a4a4a]" : "text-sm uppercase tracking-wider opacity-50 text-right"
                    )}>
                      {msg.role === "model" && i === messages.length - 1 && i > 0 && (
                        <h2 className="text-2xl mb-5 text-foreground font-normal">Let's look at this...</h2>
                      )}
                      <MathMessage {...msg} />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 text-secondary"
                >
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  <span className="text-sm font-serif italic opacity-60">Socrates is reflecting...</span>
                </motion.div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <div className="mt-8 flex flex-col gap-4">
            {messages.length > 1 && messages[messages.length - 1].role === "model" && (
              <div className="student-actions flex flex-col gap-3">
                <button 
                  className="editorial-btn"
                  onClick={() => setInput("Why did we do that?")}
                >
                  <span>"Wait, why do we do that?"</span>
                  <span className="why-tag">Concept</span>
                </button>
                <button 
                  className="editorial-btn"
                  onClick={() => setInput("What's the next step?")}
                >
                  <span>"I see it. What's the next step?"</span>
                </button>
                <button 
                  className="editorial-btn editorial-btn-primary"
                  onClick={() => setInput("I'm not sure where to start. Walk me through it.")}
                >
                  <span>I'm not sure where to start. Walk me through it.</span>
                </button>
              </div>
            )}
            
            <div className="flex items-center gap-3 mt-2">
              <ImageUploader onImageSelect={setSelectedImage} />
              <div className="flex-1 relative">
                <Input
                  placeholder="Ask Socrates anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  className="h-12 rounded-full border-secondary/30 focus-visible:ring-secondary bg-white/50 pr-12"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute right-1 top-1 h-10 w-10 rounded-full text-secondary hover:bg-secondary hover:text-white"
                  onClick={handleSend}
                  disabled={isLoading || (!input.trim() && !selectedImage)}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-[60px] pb-[40px] pt-[20px] flex gap-10 text-[12px] opacity-50">
        <div>Ask anything. There are no small questions here.</div>
        <div className="hidden md:block">Press Enter to send your thoughts to Socrates</div>
      </footer>
    </div>
  );
}

