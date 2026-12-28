import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Send, X } from 'lucide-react';
import type { StoreStatus } from '../utils/storeHours';
import {
  QUICK_REPLY_CHIPS,
  generateAssistantReply,
  generateWelcomeMessage,
  type AssistantAction,
} from '../utils/assistantEngine';
import { IFoodIcon, PizzaChatIcon, WhatsAppIcon } from './Icons';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: AssistantAction[];
}

interface ChatAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  storeStatus: StoreStatus;
  hasCartBar: boolean;
}

export const ChatAssistant: React.FC<ChatAssistantProps> = React.memo(({
  isOpen,
  onClose,
  storeStatus,
  hasCartBar,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const welcome = generateWelcomeMessage(storeStatus);
    return [
      {
        id: 'welcome',
        sender: 'bot',
        text: welcome.text,
        actions: welcome.actions,
      },
    ];
  });

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setMounted(true);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    } else if (mounted) {
      setVisible(false);
      const delay = typeof window !== 'undefined' && window.innerWidth >= 640 ? 110 : 150;
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setMounted(false);
      }, delay);
    }
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mounted, onClose]);

  useEffect(() => {
    if (!visible) return;
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, visible]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = generateAssistantReply(trimmed);
    const botMsg: ChatMessage = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputValue('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    sendMessage(inputValue);
  };

  const handleMenuNavigation = () => {
    onClose();
    const menuEl = document.getElementById('cardapio');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!mounted) return null;

  return (
    <section
      role="dialog"
      aria-label="Atendente Sabor da Família"
      className={`fixed right-3 sm:right-5 z-[60] w-[min(86vw,325px)] sm:w-[330px] rounded-[24px] flex flex-col overflow-hidden bg-[#FAF8F5] dark:bg-[#1C1917] border border-[#E7E2DA] dark:border-white/[0.1] shadow-2xl shadow-black/25 dark:shadow-black/60 origin-bottom-right transition-[transform,opacity] duration-[150ms] sm:duration-[110ms] ease-out will-change-transform ${
        hasCartBar
          ? 'bottom-[calc(9.5rem+env(safe-area-inset-bottom))] max-h-[min(390px,calc(100dvh-14.25rem))]'
          : 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))] max-h-[min(390px,calc(100dvh-10.5rem))]'
      } ${
        visible
          ? 'opacity-100 scale-100 translate-y-0'
          : 'opacity-0 scale-[0.98] translate-y-2 pointer-events-none'
      }`}
    >
      {/* Fixed Compact Header */}
      <div className="shrink-0 pl-3.5 pr-2 py-2 bg-[#1C1917] dark:bg-[#12100E] text-[#FAF8F5] border-b border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#24201D] border border-[#D97706]/70 flex items-center justify-center shrink-0 text-[#FAF8F5]">
            <PizzaChatIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-bold leading-tight text-[#FAF8F5] truncate">
              Atendente Sabor da Família
            </h2>
            <p className="text-[11px] leading-tight mt-0.5 flex items-center gap-1.5 text-[#D6D3D1]">
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  storeStatus.isOpen ? 'bg-emerald-400' : 'bg-red-400'
                }`}
              />
              <span className="truncate">
                {storeStatus.isOpen ? 'Aberto agora • até 00h' : 'Fechado • abre às 18h'}
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar atendente"
          className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full hover:bg-white/[0.12] text-[#FAF8F5] shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/[0.08]">
            <X className="w-4 h-4" aria-hidden="true" />
          </span>
        </button>
      </div>

      {/* Scrollable Messages Area — Quick-reply chips live INSIDE this container */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-3 space-y-2.5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#D6D0C6] dark:[&::-webkit-scrollbar-thumb]:bg-white/15"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed whitespace-pre-line ${
                msg.sender === 'user'
                  ? 'bg-[#B91C1C] text-white rounded-br-md'
                  : 'bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] border border-[#E7E2DA] dark:border-white/[0.08] rounded-bl-md'
              }`}
            >
              {msg.text}
            </div>

            {msg.sender === 'bot' && msg.actions && msg.actions.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[95%]">
                {msg.actions.map((action, idx) => {
                  if (action.type === 'menu') {
                    return (
                      <button
                        key={`${msg.id}-act-${idx}`}
                        type="button"
                        onClick={handleMenuNavigation}
                        className="inline-flex items-center gap-1 min-h-[30px] px-2.5 py-1 rounded-full bg-[#B91C1C]/10 hover:bg-[#B91C1C] text-[#B91C1C] dark:text-red-400 hover:text-white dark:hover:text-white border border-[#B91C1C]/25 text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        <span>{action.label}</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </button>
                    );
                  }

                  if (action.type === 'whatsapp') {
                    return (
                      <a
                        key={`${msg.id}-act-${idx}`}
                        href={action.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 py-1 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-semibold transition-colors"
                      >
                        <WhatsAppIcon className="w-3 h-3 shrink-0" />
                        <span>{action.label}</span>
                      </a>
                    );
                  }

                  return (
                    <a
                      key={`${msg.id}-act-${idx}`}
                      href={action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 py-1 rounded-full bg-white dark:bg-[#24201D] hover:border-[#EA1D2C]/50 text-[#1C1917] dark:text-[#FAF8F5] border border-[#E7E2DA] dark:border-white/[0.12] text-[11px] font-semibold transition-colors"
                    >
                      <IFoodIcon className="w-3.5 h-3.5 text-[#EA1D2C] shrink-0" />
                      <span>{action.label}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {/* Quick-Reply Chips INSIDE scrollable area right below the latest message */}
        <div
          aria-label="Perguntas rápidas"
          className="grid grid-cols-2 gap-1.5 w-full pt-1"
        >
          {QUICK_REPLY_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => sendMessage(chip.query)}
              className="w-full min-h-[44px] sm:min-h-[34px] px-2.5 py-1.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] hover:border-[#D97706] hover:text-[#B91C1C] dark:hover:text-[#FBBF24] text-[11px] font-medium leading-tight text-[#1C1917] dark:text-[#FAF8F5] overflow-hidden text-ellipsis box-border transition-colors cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Fixed Bottom Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 px-2.5 py-2 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] flex items-center gap-2"
      >
        <label htmlFor="assistant-chat-input" className="sr-only">
          Digite sua dúvida sobre o cardápio
        </label>
        <input
          ref={inputRef}
          id="assistant-chat-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Digite sua dúvida..."
          className="flex-1 min-w-0 min-h-[44px] px-3 py-2 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] placeholder:text-[#57534E]/75 dark:placeholder:text-[#A8A29E]/75 focus:outline-none focus:border-[#B91C1C]"
        />
        <button
          type="submit"
          aria-label="Enviar mensagem"
          disabled={!inputValue.trim()}
          className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-45 disabled:pointer-events-none text-white shrink-0 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
});
