import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Send, X, MessageSquare, Loader2, AlertCircle, CheckCircle2, Paperclip, Mic, MicOff, Image as ImageIcon } from 'lucide-react';
import { Transaction } from '../types';

interface Message {
  role: 'user' | 'assistant';
  content: string | (string | { inlineData: { data: string, mimeType: string } })[];
  displayContent?: string;
  isError?: boolean;
  isSuccess?: boolean;
}

interface AssistantDrawerProps {
  onRegisterExpense: (transaction: Omit<Transaction, 'id'>) => void;
  userContext: {
    name: string;
    availableBalance: number;
    currentDate: string;
  };
}

export default function AssistantDrawer({ onRegisterExpense, userContext }: AssistantDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola, ${userContext.name}! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes enviarme una foto de un recibo o una nota de voz para registrar un gasto.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const fileToBase64 = (file: File): Promise<{ data: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve({ data: base64String, mimeType: file.type });
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileData = await fileToBase64(file);
      const isImage = file.type.startsWith('image/');
      const isAudio = file.type.startsWith('audio/');

      if (!isImage && !isAudio) {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'Por ahora solo puedo procesar imágenes de recibos o notas de voz.',
          isError: true 
        }]);
        return;
      }

      const displayMsg = isImage ? 'Enviando imagen...' : 'Enviando audio...';
      const userMessage: Message = { 
        role: 'user', 
        content: [
          { text: displayMsg },
          { inlineData: fileData }
        ] as any,
        displayContent: displayMsg
      };

      await processMessage(userMessage);
    } catch (err) {
      console.error('Error uploading file:', err);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], 'voice-note.webm', { type: 'audio/webm' });
        const fileData = await fileToBase64(file);

        const userMessage: Message = { 
          role: 'user', 
          content: [
            { text: 'Nota de voz enviada' },
            { inlineData: fileData }
          ] as any,
          displayContent: '🎙️ Nota de voz enviada'
        };

        await processMessage(userMessage);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'No pude acceder al micrófono. Por favor verifica los permisos.',
        isError: true 
      }]);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMessage: Message = { role: 'user', content: input.trim(), displayContent: input.trim() };
    setInput('');
    await processMessage(userMessage);
  };

  const processMessage = async (userMessage: Message) => {
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Formatear mensajes para la API de Gemini (node SDK style)
      const chatHistory = [...messages, userMessage].map(m => {
        const parts = Array.isArray(m.content) ? m.content : [{ text: m.content }];
        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: parts.map(p => {
            if (typeof p === 'string') return { text: p };
            if ('text' in p) return p;
            if ('inlineData' in p) return p;
            return { text: JSON.stringify(p) };
          })
        };
      });

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chatHistory,
          userContext
        })
      });

      const data = await response.json();

      if (!response.ok) {
        let errorMsg = 'Ocurrió un error.';
        if (data.code === 429) {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        } else if (data.code === 503) {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else {
          errorMsg = data.error || errorMsg;
        }
        
        setMessages(prev => [...prev, { role: 'assistant', content: errorMsg, isError: true }]);
      } else {
        if (data.text) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
        }

        if (data.functionCalls && data.functionCalls.length > 0) {
          for (const call of data.functionCalls) {
            if (call.name === 'registerExpense') {
              const { amount, date, description, category } = call.args;
              
              const iconMap: Record<string, string> = {
                'Alimentación': 'UtensilsCrossed',
                'Transporte': 'Bus',
                'Servicios públicos': 'Zap',
                'Entretenimiento y ocio': 'Film',
                'Ropa y compras personales': 'ShoppingBag'
              };

              onRegisterExpense({
                amount,
                date: new Date(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
                description,
                category,
                iconName: iconMap[category] || 'HelpCircle',
                type: 'expense'
              });

              setMessages(prev => [...prev, { 
                role: 'assistant', 
                content: `¡Listo, ${userContext.name}! He guardado tu gasto de $${amount.toLocaleString('es-CO')} en ${description}.`,
                isSuccess: true
              }]);
            }
          }
        }
      }
    } catch (error: any) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'No pude conectarme con el servidor.', isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#5B3DF5] rounded-full shadow-2xl shadow-blue-900/40 flex items-center justify-center text-white hover:scale-110 transition-all active:scale-95 z-40"
      >
        <Bot size={28} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0a0f1d] border-l border-white/5 z-50 flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#151a28]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#5B3DF5]/20 rounded-xl flex items-center justify-center">
                    <Bot size={24} className="text-[#5B3DF5]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">Asistente IA</h3>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">En línea</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-4 scroll-smooth">
                {messages.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm ${
                      msg.role === 'user' 
                        ? 'bg-[#5B3DF5] text-white rounded-tr-none' 
                        : msg.isError 
                          ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-tl-none'
                          : msg.isSuccess
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-tl-none'
                            : 'bg-white/5 text-slate-300 rounded-tl-none'
                    }`}>
                      {msg.isError && <AlertCircle size={14} className="inline mr-2" />}
                      {msg.isSuccess && <CheckCircle2 size={14} className="inline mr-2" />}
                      {msg.displayContent || (typeof msg.content === 'string' ? msg.content : 'Mensaje multimedia')}
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white/5 p-4 rounded-2xl rounded-tl-none flex gap-3 items-center">
                      <div className="flex gap-1">
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-slate-500 rounded-full" />
                      </div>
                      <span className="text-xs text-slate-500 font-medium">Asistente está pensando...</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-white/5 bg-[#151a28]">
                <div className="flex gap-2 items-end">
                  <div className="flex-grow relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Escribe, sube una foto o envía audio..."
                      className="w-full bg-[#0a0f1d] border border-white/5 rounded-2xl py-4 pl-4 pr-12 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]/50 transition-all"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || isLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#5B3DF5] text-white rounded-xl disabled:opacity-50 transition-all"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isLoading}
                      className="p-4 bg-white/5 text-slate-400 rounded-2xl hover:bg-white/10 transition-all hover:text-white"
                      title="Subir recibo"
                    >
                      <Paperclip size={20} />
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*,audio/*" 
                      onChange={handleFileUpload}
                    />
                    
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isLoading}
                      className={`p-4 rounded-2xl transition-all flex items-center justify-center ${
                        isRecording 
                          ? 'bg-rose-500 text-white animate-pulse' 
                          : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                      }`}
                      title={isRecording ? 'Detener grabación' : 'Grabar nota de voz'}
                    >
                      {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
