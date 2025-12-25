import React, { useState } from 'react';
import { Send, Plus, Wrench, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { cn } from '../lib/utils';
import { mockChatMessages } from '../data/mock';
import ModeSelector from './ModeSelector';
import NexusIcon from './NexusIcon';
import { ScrollArea } from './ui/scroll-area';

const ChatView = () => {
  const [messages, setMessages] = useState(mockChatMessages);
  const [inputValue, setInputValue] = useState('');
  const [selectedMode, setSelectedMode] = useState('pro');
  const [expandedReasoning, setExpandedReasoning] = useState({});

  const handleSend = () => {
    if (!inputValue.trim()) return;
    
    const newMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString()
    };
    
    setMessages([...messages, newMessage]);
    setInputValue('');
    
    // Simulate agent response
    setTimeout(() => {
      const agentResponse = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: 'Processing your request. Initializing reconnaissance protocols...',
        timestamp: new Date().toISOString(),
        reasoning: 'Analyzing the provided target information and determining optimal attack vectors based on the selected operation mode.',
        toolCalls: ['nmap -sV target']
      };
      setMessages(prev => [...prev, agentResponse]);
    }, 1000);
  };

  const toggleReasoning = (messageId) => {
    setExpandedReasoning(prev => ({
      ...prev,
      [messageId]: !prev[messageId]
    }));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="px-4 md:px-6 py-3 md:py-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <NexusIcon size={28} />
          <div>
            <h1 className="text-base md:text-lg font-mono font-bold text-zinc-100">Mission Control</h1>
            <p className="text-zinc-500 font-mono text-[10px] md:text-xs">Autonomous Penetration Testing Interface</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4 md:p-6">
        <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto">
          {messages.map((message) => (
            <MessageBubble 
              key={message.id} 
              message={message}
              isExpanded={expandedReasoning[message.id]}
              onToggleReasoning={() => toggleReasoning(message.id)}
            />
          ))}
        </div>
      </ScrollArea>

      {/* Input Area */}
      <div className="border-t border-zinc-800 p-3 md:p-4">
        <div className="max-w-4xl mx-auto">
          {/* Mode Selector */}
          <ModeSelector selectedMode={selectedMode} setSelectedMode={setSelectedMode} />
          
          {/* Input Container */}
          <div className="flex items-center gap-1 md:gap-2 bg-[#0a0a0a] border border-zinc-800 rounded-lg p-2">
            {/* Left Actions */}
            <div className="flex items-center gap-0.5 md:gap-1">
              <button 
                className="p-1.5 md:p-2 rounded-lg hover:bg-zinc-800 transition-colors group"
                title="Attach files"
              >
                <Plus className="w-4 md:w-5 h-4 md:h-5 text-zinc-500 group-hover:text-zinc-300" />
              </button>
              <button 
                className="p-1.5 md:p-2 rounded-lg hover:bg-zinc-800 transition-colors group"
                title="Manual tool call / MCP servers"
              >
                <Wrench className="w-4 md:w-5 h-4 md:h-5 text-zinc-500 group-hover:text-zinc-300" />
              </button>
            </div>

            {/* Text Input */}
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Enter target or command..."
              className="flex-1 bg-transparent border-none outline-none text-zinc-100 font-mono text-xs md:text-sm placeholder:text-zinc-600 px-1 md:px-2"
            />

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className={cn(
                'p-1.5 md:p-2 rounded-lg transition-all duration-200',
                inputValue.trim() 
                  ? 'bg-blue-600 hover:bg-blue-500 text-white' 
                  : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              )}
            >
              <Send className="w-4 md:w-5 h-4 md:h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const MessageBubble = ({ message, isExpanded, onToggleReasoning }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn('flex gap-3', isUser && 'justify-end')}>
      {!isUser && (
        <div className="flex-shrink-0">
          <NexusIcon size={32} />
        </div>
      )}
      
      <div className={cn('max-w-[80%]', isUser && 'order-first')}>
        {/* Main Message */}
        <div 
          className={cn(
            'rounded-lg p-4 font-mono text-sm',
            isUser 
              ? 'bg-blue-600/20 border border-blue-500/30 text-zinc-100' 
              : 'bg-[#0a0a0a] border border-zinc-800 text-zinc-300'
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
          
          {/* Tool Calls */}
          {message.toolCalls && message.toolCalls.length > 0 && (
            <div className="mt-3 pt-3 border-t border-zinc-700/50">
              <p className="text-zinc-500 text-xs uppercase tracking-wider mb-2">Tool Calls</p>
              {message.toolCalls.map((tool, idx) => (
                <code 
                  key={idx}
                  className="block bg-zinc-900 px-3 py-2 rounded text-blue-400 text-xs"
                >
                  {tool}
                </code>
              ))}
            </div>
          )}
        </div>

        {/* Agent Reasoning Toggle */}
        {message.reasoning && (
          <div className="mt-2">
            <button
              onClick={onToggleReasoning}
              className="flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors text-xs font-mono"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Agent Reasoning
            </button>
            
            {isExpanded && (
              <div className="mt-2 p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                <p className="text-purple-200 font-mono text-xs leading-relaxed">
                  {message.reasoning}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 mt-2">
          <button 
            onClick={handleCopy}
            className="p-1 rounded hover:bg-zinc-800 transition-colors"
            title="Copy message"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4 text-zinc-600 hover:text-zinc-400" />
            )}
          </button>
          <span className="text-zinc-600 font-mono text-xs">
            {new Date(message.timestamp).toLocaleTimeString()}
          </span>
        </div>
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
          <span className="text-zinc-400 font-mono text-sm">U</span>
        </div>
      )}
    </div>
  );
};

export default ChatView;
