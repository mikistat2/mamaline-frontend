import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { chatService } from '../services/api';
import { Send, Bot, Trash2, Mic, MicOff } from 'lucide-react';
import toast from 'react-hot-toast';

const QUICK_QUESTIONS = {
  am: [
    'ራስ ምታት ሲኖርኝ ምን ላድርግ?',
    'ምን ምን ምግቦች ልበላ?',
    'የፅንስ እንቅስቃሴ አልሰማሁም',
    'ጎምዛዛ ምላስ ምን ምልክት ነው?',
    'ለወሊድ እንዴት እዘጋጃለሁ?',
  ],
  en: [
    'I have a severe headache',
    'What foods should I eat?',
    "I can't feel baby moving",
    'How to prepare for labor?',
    'Signs of preeclampsia?',
  ]
};

export default function ChatPage() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadHistory = async () => {
    try {
      const data = await chatService.getHistory();
      if (data.messages?.length > 0) {
        setMessages(data.messages);
      } else {
        setMessages([{
          _id: 'welcome',
          role: 'assistant',
          content: t('aiWelcome'),
          timestamp: new Date()
        }]);
      }
    } catch {
      setMessages([{
        _id: 'welcome',
        role: 'assistant',
        content: t('aiWelcome'),
        timestamp: new Date()
      }]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;

    const userMsg = { _id: Date.now(), role: 'user', content: msg, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const data = await chatService.sendMessage(msg, i18n.language);
      const assistantMsg = {
        _id: Date.now() + 1,
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
      setMessages(prev => prev.filter(m => m._id !== userMsg._id));
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    if (!confirm(isAmharic ? 'ታሪኩን ሁሉ ሰርዝ?' : 'Clear all chat history?')) return;
    try {
      await chatService.clearHistory();
      setMessages([{
        _id: 'welcome',
        role: 'assistant',
        content: t('aiWelcome'),
        timestamp: new Date()
      }]);
      toast.success(isAmharic ? 'ታሪኩ ተሰርዟል' : 'History cleared');
    } catch {
      toast.error('Failed to clear history');
    }
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error(isAmharic ? 'ድምጽ ግብዓት አይደገፍም' : 'Voice input not supported');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = isAmharic ? 'am-ET' : 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onend = () => setIsRecording(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isEmergency = (content) => {
    return content.toLowerCase().includes('emergency') || content.includes('⚠️') || 
           content.toLowerCase().includes('hospital immediately') || content.includes('URGENT');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-rose-500 rounded-xl flex items-center justify-center">
            <Bot size={18} className="text-white" />
          </div>
          <div>
            <h1 className={`font-bold text-gray-800 dark:text-white text-sm ${isAmharic ? 'font-amharic' : ''}`}>
              {t('aiAssistant')}
            </h1>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-gray-400">{isAmharic ? 'ዝግጁ' : 'Online'}</span>
            </div>
          </div>
        </div>
        <button onClick={clearHistory} className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
          <Trash2 size={16} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-3">
        {loadingHistory ? (
          <div className="flex justify-center py-8">
            <div className="flex gap-1">
              {[0,1,2].map(i => <div key={i} className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}} />)}
            </div>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg._id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}>
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-rose-500 rounded-full flex items-center justify-center mr-2 flex-shrink-0 self-end mb-1">
                  <Bot size={14} className="text-white" />
                </div>
              )}
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'order-2' : ''}`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-primary-500 to-rose-500 text-white rounded-br-sm'
                    : isEmergency(msg.content)
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800 rounded-bl-sm'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-700 rounded-bl-sm'
                } ${isAmharic ? 'font-amharic' : ''}`}>
                  {msg.content}
                </div>
                <p className={`text-[10px] text-gray-400 mt-0.5 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {formatTime(msg.timestamp)}
                </p>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-rose-500 rounded-full flex items-center justify-center mr-2">
              <Bot size={14} className="text-white" />
            </div>
            <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1 items-center">
                {[0,1,2].map(i => (
                  <div key={i} className="w-2 h-2 bg-gray-300 dark:bg-gray-500 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick questions */}
      {messages.length <= 1 && (
        <div className="px-4 py-2">
          <p className={`text-xs text-gray-400 mb-2 ${isAmharic ? 'font-amharic' : ''}`}>
            {isAmharic ? 'ፈጣን ጥያቄዎች' : 'Quick questions'}
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {(QUICK_QUESTIONS[isAmharic ? 'am' : 'en']).map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)}
                className={`flex-shrink-0 px-3 py-1.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-full text-xs font-medium border border-primary-100 dark:border-primary-800 hover:bg-primary-100 transition-colors whitespace-nowrap ${isAmharic ? 'font-amharic' : ''}`}>
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-end gap-2">
          <button onClick={startVoice}
            className={`p-2.5 rounded-xl transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300 hover:bg-gray-200'}`}>
            {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-end overflow-hidden">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
              placeholder={t('typeMessage')}
              rows={1}
              className={`flex-1 bg-transparent px-4 py-3 text-sm text-gray-800 dark:text-white resize-none focus:outline-none max-h-24 ${isAmharic ? 'font-amharic' : ''}`}
              style={{ minHeight: '44px' }}
            />
          </div>
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
            className="p-2.5 bg-gradient-to-br from-primary-500 to-rose-500 text-white rounded-xl disabled:opacity-50 hover:opacity-90 active:scale-95 transition-all shadow-md shadow-primary-200">
            <Send size={18} />
          </button>
        </div>
        <p className={`text-center text-[10px] text-gray-400 mt-1.5 ${isAmharic ? 'font-amharic' : ''}`}>
          {isAmharic ? 'AI ምክር - ሐኪምን አይተካም' : 'AI advice only — not a substitute for medical care'}
        </p>
      </div>
    </div>
  );
}
