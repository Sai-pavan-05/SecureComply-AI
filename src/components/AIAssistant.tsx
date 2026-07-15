import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Shield, User, HelpCircle, Loader } from 'lucide-react';

interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
}

// Simple parser to render markdown details safely
const renderFormattedText = (text: string) => {
  const lines = text.split('\n');
  let inCodeBlock = false;
  let codeContent: string[] = [];
  
  return lines.map((line, idx) => {
    // Code block detection
    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        inCodeBlock = false;
        const code = codeContent.join('\n');
        codeContent = [];
        return (
          <pre key={idx} className="bg-zinc-950 text-zinc-200 border border-zinc-800 rounded-md p-3 font-mono text-xs overflow-x-auto my-2">
            <code>{code}</code>
          </pre>
        );
      } else {
        inCodeBlock = true;
        return null;
      }
    }
    
    if (inCodeBlock) {
      codeContent.push(line);
      return null;
    }
    
    // Headings
    if (line.startsWith('### ')) {
      return <h4 key={idx} className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mt-4 mb-1.5">{line.substring(4)}</h4>;
    }
    if (line.startsWith('## ')) {
      return <h3 key={idx} className="text-base font-extrabold text-zinc-950 dark:text-zinc-50 mt-5 mb-2">{line.substring(3)}</h3>;
    }
    if (line.startsWith('# ')) {
      return <h2 key={idx} className="text-lg font-black text-zinc-950 dark:text-zinc-50 mt-6 mb-3">{line.substring(2)}</h2>;
    }
    
    // Bold replacements
    let formattedLine: React.ReactNode = line;
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    
    while ((match = boldRegex.exec(line)) !== null) {
      parts.push(line.substring(lastIndex, match.index));
      parts.push(<strong key={match.index} className="font-bold text-zinc-950 dark:text-zinc-100">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }
    
    if (parts.length > 0) {
      parts.push(line.substring(lastIndex));
      formattedLine = <>{parts}</>;
    }

    // Bullet points
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      return (
        <ul key={idx} className="list-disc pl-5 my-1 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{line.trim().substring(2)}</li>
        </ul>
      );
    }

    // Standard paragraph
    if (line.trim() === '') return <div key={idx} className="h-2" />;
    return <p key={idx} className="text-xs text-zinc-700 dark:text-zinc-300 leading-5 my-1">{formattedLine}</p>;
  }).filter(el => el !== null);
};

export default function AIAssistant() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'ai',
      text: "Hello! I am your SecureComply AI Security Consultant. Ask me anything about OWASP vulnerabilities, web headers, port exposures, or compliance certifications (e.g. 'Why is SQL Injection dangerous?')."
    }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userText = query;
    setQuery('');
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await axios.post('/api/assistant', { question: userText });
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: res.data.answer }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'ai',
        text: "Sorry, I couldn't reach the security intelligence servers. Please check your connection or try again."
      }]);
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (q: string) => {
    setQuery(q);
  };

  return (
    <div className="flex flex-col border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0c0c0f] h-[80vh] overflow-hidden shadow-sm">
      {/* Top Banner */}
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="p-2 bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 rounded-lg">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">AI Security Assistant</h3>
          <p className="text-xs text-zinc-500">Virtual security consultant trained in secure coding & compliance standards.</p>
        </div>
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`p-2 rounded-lg h-fit ${m.sender === 'user' ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300' : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'}`}>
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            </div>
            <div className={`rounded-xl p-4 border text-sm shadow-sm ${
              m.sender === 'user'
                ? 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-tr-none'
                : 'bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-850 text-zinc-900 dark:text-zinc-100 rounded-tl-none'
            }`}>
              {m.sender === 'user' ? <p className="text-xs leading-5 whitespace-pre-wrap">{m.text}</p> : renderFormattedText(m.text)}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="p-2 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded-lg h-fit">
              <Shield className="w-4 h-4 animate-pulse" />
            </div>
            <div className="rounded-xl p-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-tl-none shadow-sm flex items-center gap-2">
              <Loader className="w-4 h-4 animate-spin text-blue-500" />
              <span className="text-xs text-zinc-500">Formulating secure fix recommendation...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Presets List */}
      <div className="px-4 py-2 border-t border-zinc-150 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center gap-2 overflow-x-auto text-xs whitespace-nowrap">
        <span className="text-zinc-500 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5" /> Presets:
        </span>
        <button
          onClick={() => loadPreset("Why is SQL Injection dangerous?")}
          className="border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full px-2.5 py-1 text-zinc-600 dark:text-zinc-350 transition-colors"
        >
          Why is SQL Injection dangerous?
        </button>
        <button
          onClick={() => loadPreset("How do I fix Cross-Site Scripting (XSS)?")}
          className="border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full px-2.5 py-1 text-zinc-600 dark:text-zinc-350 transition-colors"
        >
          How do I fix Cross-Site Scripting (XSS)?
        </button>
        <button
          onClick={() => loadPreset("What is CSRF and how does it work?")}
          className="border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full px-2.5 py-1 text-zinc-600 dark:text-zinc-350 transition-colors"
        >
          What is CSRF?
        </button>
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Ask a security question (e.g. Explain SQL Injection and how to write secure parameterized code)..."
          className="flex-1 bg-[#ffffff] dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-[8px] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-zinc-950 dark:text-zinc-100"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded-lg p-2.5 flex items-center justify-center transition-colors shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
