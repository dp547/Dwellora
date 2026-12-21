"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { MessageSquare, X, Send, Sparkles, RotateCcw, ArrowUpRight } from "lucide-react";
import { getChatbotReply, QUICK_PROMPTS, type ChatbotLink } from "./knowledge-base";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  links?: ChatbotLink[];
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: "Hi! I'm the Dwellora Assistant. Ask me about co-buying across India, ownership splits, RERA & legal checklists, or finding co-buyers.",
};

export function DwelloraChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply = getChatbotReply(trimmed);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: reply.text,
        links: reply.links,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          className="mb-3 flex h-[480px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-[#FFB547]/30 bg-[#16284C] shadow-2xl shadow-black/50"
          role="dialog"
          aria-label="Dwellora Assistant"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#2C2830] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFB547] text-[#16284C]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Dwellora Assistant</h3>
                <p className="text-[11px] text-[#FFB547]">All-India Co-Buying Guide</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                className="rounded-lg p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                className="rounded-lg p-1.5 text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "rounded-br-sm bg-[#FFB547] font-medium text-[#16284C]"
                      : "rounded-bl-sm border border-white/10 bg-[#2C2830] text-zinc-100"
                  }`}
                >
                  {msg.text}
                </div>
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="inline-flex items-center gap-1 rounded-full border border-[#FFB547]/40 bg-[#2C2830] px-2.5 py-1 text-[11px] font-medium text-[#FFB547] transition hover:bg-[#FFB547] hover:text-[#16284C]"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-[#2C2830] px-3.5 py-2 text-xs text-zinc-300">
                  Typing...
                </div>
              </div>
            )}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#16284C]/90 px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="shrink-0 rounded-full border border-white/15 bg-[#2C2830] px-2.5 py-1 text-[11px] text-zinc-200 transition hover:border-[#FFB547]/60 hover:text-[#FFB547]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-white/10 bg-[#2C2830] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about co-buying in India..."
              className="flex-1 rounded-xl border border-white/10 bg-[#16284C] px-3 py-2 text-xs text-white placeholder-zinc-400 focus:border-[#FFB547] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFB547] text-[#16284C] transition hover:bg-[#FFC66B] disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Dwellora Assistant" : "Open Dwellora Assistant"}
        className="flex h-13 w-13 items-center justify-center rounded-full border border-[#FFB547]/40 bg-[#FFB547] p-3.5 text-[#16284C] shadow-lg shadow-black/40 transition hover:scale-105 hover:bg-[#FFC66B]"
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </button>
    </div>
  );
}
