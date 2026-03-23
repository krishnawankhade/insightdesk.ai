import React, { useState, useRef, useEffect } from 'react';
import {
  BarChart3,
  MessageSquare,
  Settings,
  Zap,
  Send,
  AlertCircle,
  CheckCircle,
  Loader,
  Brain,
  Menu,
  X,
  Home,
  Ticket,
  Lightbulb,
  HelpCircle,
} from 'lucide-react';

const InsightDeskUI = () => {
  // State Management
  const [activeNav, setActiveNav] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [contentView, setContentView] = useState('input'); // 'input' | 'processing' | 'ticket' | 'chat'
  const [problemInput, setProblemInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiThinking]);

  // Simulate ML Processing
  const handleSubmitProblem = async () => {
    if (!problemInput.trim()) return;

    // Show processing state
    setContentView('processing');

    // Simulate ML delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Generate mock ticket with ML prediction
    const categories = [
      'Account Access',
      'Billing Issue',
      'Technical Bug',
      'Performance',
      'Feature Request',
    ];
    const solutions = [
      'Try clearing your browser cache and logging in again.',
      'Check your billing settings in the account panel.',
      'Our team is investigating this issue. Expected fix: 24 hours.',
      'Enable hardware acceleration in your browser settings.',
      'This feature is on our roadmap. Thanks for the suggestion!',
    ];

    const randomCategory = categories[
      Math.floor(Math.random() * categories.length)
    ];
    const randomSolution = solutions[
      Math.floor(Math.random() * solutions.length)
    ];

    const ticket = {
      id: `TKT-${Math.floor(Math.random() * 100000)}`,
      category: randomCategory,
      confidence: (85 + Math.random() * 15).toFixed(1),
      solution: randomSolution,
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };

    setGeneratedTicket(ticket);
    setContentView('ticket');
  };

  // Handle transition to chat
  const handleStartChat = () => {
    const initialMessage = {
      id: 1,
      role: 'ai',
      content: `I've analyzed your issue: "${problemInput}". It looks like a ${generatedTicket.category.toLowerCase()} problem. Here's what I suggest:\n\n${generatedTicket.solution}\n\nWould you like me to elaborate or explore other solutions?`,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
    setContentView('chat');
  };

  // Handle chat submission
  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      role: 'user',
      content: chatInput,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setChatInput('');
    setIsAiThinking(true);

    // Simulate AI response delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const aiResponses = [
      'That makes sense. Let me dig deeper into your account settings to identify the root cause.',
      'I understand your concern. Have you tried the basic troubleshooting steps I outlined?',
      "Great question! This often happens due to browser caching. Let's try a few more things.",
      'I can escalate this to our specialist team if needed. Would you like me to do that?',
      "I've found similar cases in our knowledge base. Let me fetch a detailed guide for you.",
      'Thanks for clarifying. Based on your description, I recommend this approach...',
    ];

    const aiMessage = {
      id: messages.length + 2,
      role: 'ai',
      content: aiResponses[Math.floor(Math.random() * aiResponses.length)],
      timestamp: new Date(),
    };

    setIsAiThinking(false);
    setMessages((prev) => [...prev, aiMessage]);
  };

  // Handle Enter key in chat
  const handleChatKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Reset to create new ticket
  const handleNewTicket = () => {
    setProblemInput('');
    setMessages([]);
    setChatInput('');
    setGeneratedTicket(null);
    setContentView('input');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-slate-50 transition-all duration-300 flex flex-col shadow-lg`}
      >
        {/* Logo & Toggle */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-indigo-500" />
              <span className="font-bold text-lg">InsightDesk</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'overview', label: 'Overview', icon: Home },
            { id: 'tickets', label: 'Tickets', icon: Ticket },
            { id: 'insights', label: 'AI Insights', icon: Lightbulb },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveNav(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                activeNav === id
                  ? 'bg-indigo-600 text-white'
                  : 'hover:bg-slate-800 text-slate-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              {sidebarOpen && <span>{label}</span>}
            </button>
          ))}
        </nav>

        {/* Model Status Card */}
        <div className="p-4 border-t border-slate-800">
          {sidebarOpen && (
            <div className="bg-slate-800 rounded-2xl p-4 space-y-3">
              <div className="text-sm font-semibold text-slate-200">
                Model Status
              </div>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Local ML Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Gemini Connected</span>
                </div>
              </div>
              <button className="w-full mt-2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors">
                Settings
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-6 shadow-sm">
          <h1 className="text-3xl font-bold text-slate-900">Support Dashboard</h1>
          <p className="text-slate-600 text-sm mt-1">
            AI-powered ticket triage and support
          </p>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto p-8">
          {contentView === 'input' && (
            <InputView
              problemInput={problemInput}
              setProblemInput={setProblemInput}
              onSubmit={handleSubmitProblem}
            />
          )}

          {contentView === 'processing' && <ProcessingView />}

          {contentView === 'ticket' && (
            <TicketView
              ticket={generatedTicket}
              problemInput={problemInput}
              onStartChat={handleStartChat}
            />
          )}

          {contentView === 'chat' && (
            <ChatView
              messages={messages}
              isAiThinking={isAiThinking}
              chatInput={chatInput}
              setChatInput={setChatInput}
              onSendMessage={handleSendMessage}
              onChatKeyPress={handleChatKeyPress}
              ticket={generatedTicket}
              onNewTicket={handleNewTicket}
              messagesEndRef={messagesEndRef}
            />
          )}
        </main>
      </div>
    </div>
  );
};

// Input View Component
const InputView = ({ problemInput, setProblemInput, onSubmit }) => {
  const [activeTickets] = useState(3);
  const [aiEfficiency] = useState(94);

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Active Tickets</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">
                {activeTickets}
              </p>
              <p className="text-xs text-slate-500 mt-2">+2 this week</p>
            </div>
            <MessageSquare className="w-10 h-10 text-indigo-500" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">AI Efficiency</p>
              <p className="text-4xl font-bold text-slate-900 mt-2">
                {aiEfficiency}%
              </p>
              <p className="text-xs text-slate-500 mt-2">Automated triage</p>
            </div>
            <Zap className="w-10 h-10 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Smart Ticket Input */}
      <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6 border border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Create New Ticket
          </h2>
          <p className="text-slate-600">
            Describe your issue and our AI will automatically triage and suggest
            solutions.
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-3">
            What's your problem?
          </label>
          <textarea
            value={problemInput}
            onChange={(e) => setProblemInput(e.target.value)}
            placeholder="I'm having trouble logging into my account... or I received an error message..."
            className="w-full h-32 p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none outline-none transition-all"
          />
        </div>

        <div className="flex justify-end">
          <button
            onClick={onSubmit}
            disabled={!problemInput.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors shadow-lg"
          >
            <Brain className="w-5 h-5" />
            Analyze with ML
          </button>
        </div>

        {/* Info Box */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex gap-3">
          <HelpCircle className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-indigo-900">
            <strong>Smart Triage:</strong> Our local ML model analyzes your
            ticket in real-time and provides automated solutions. If needed,
            escalate to our AI specialist (Gemini-powered).
          </div>
        </div>
      </div>
    </div>
  );
};

// Processing View Component
const ProcessingView = () => {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white rounded-2xl shadow-2xl p-12 text-center max-w-md border border-slate-200">
        <div className="mb-6 flex justify-center">
          <div className="relative w-16 h-16">
            <Loader className="w-16 h-16 text-indigo-600 animate-spin" />
            <Brain className="w-8 h-8 text-indigo-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-2">
          Processing with Local ML...
        </h3>
        <p className="text-slate-600 mb-2">
          Analyzing your ticket and identifying the best category and solution.
        </p>
        <div className="mt-6 space-y-1">
          <div className="text-xs text-slate-500">Step 1: Feature extraction</div>
          <div className="w-full bg-slate-200 rounded-full h-1"></div>
          <div className="text-xs text-slate-500 mt-3">
            Step 2: Classification
          </div>
          <div className="w-2/3 bg-indigo-600 rounded-full h-1"></div>
        </div>
      </div>
    </div>
  );
};

// Ticket View Component
const TicketView = ({ ticket, problemInput, onStartChat }) => {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-2xl border border-slate-200 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-600 uppercase tracking-wide">
              Ticket Generated
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              {ticket.id}
            </h2>
          </div>
          <CheckCircle className="w-12 h-12 text-green-500 flex-shrink-0" />
        </div>

        {/* Problem Summary */}
        <div className="border-l-4 border-indigo-600 pl-4 py-2">
          <p className="text-sm text-slate-600 font-medium">Your Issue</p>
          <p className="text-slate-900 mt-1">{problemInput}</p>
        </div>

        {/* ML Prediction */}
        <div className="bg-slate-50 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-600 uppercase">
                Predicted Category
              </p>
              <p className="text-lg font-bold text-slate-900 mt-2">
                {ticket.category}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600 uppercase">
                Confidence
              </p>
              <p className="text-lg font-bold text-green-600 mt-2">
                {ticket.confidence}%
              </p>
            </div>
          </div>

          {/* AI Solution */}
          <div className="border-t border-slate-200 pt-4">
            <p className="text-xs font-semibold text-slate-600 uppercase">
              Suggested Solution
            </p>
            <p className="text-slate-900 mt-2 leading-relaxed">
              {ticket.solution}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onStartChat}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-colors"
          >
            <MessageSquare className="w-5 h-5" />
            Continue to Chat
          </button>
          {/* New Ticket button would be handled by parent */}
        </div>

        {/* Metadata */}
        <div className="flex justify-between text-xs text-slate-500 pt-4 border-t border-slate-200">
          <span>Generated {ticket.timestamp}</span>
          <span>Local ML Processor</span>
        </div>
      </div>
    </div>
  );
};

// Chat View Component
const ChatView = ({
  messages,
  isAiThinking,
  chatInput,
  setChatInput,
  onSendMessage,
  onChatKeyPress,
  ticket,
  onNewTicket,
  messagesEndRef,
}) => {
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-6 text-white flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold">Smart Support Chat</h3>
          <p className="text-sm text-slate-300">
            Ticket {ticket.id} • {ticket.category}
          </p>
        </div>
        <button
          onClick={onNewTicket}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg text-sm font-medium transition-colors"
        >
          New Ticket
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl rounded-2xl px-6 py-4 ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-white border border-slate-200 text-slate-900 rounded-bl-none'
              }`}
            >
              <p className="leading-relaxed whitespace-pre-wrap">
                {message.content}
              </p>
              <p
                className={`text-xs mt-2 ${
                  message.role === 'user' ? 'text-indigo-100' : 'text-slate-500'
                }`}
              >
                {message.timestamp.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              </p>
            </div>
          </div>
        ))}

        {/* AI Thinking Animation */}
        {isAiThinking && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-6 py-4">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="bg-white border-t border-slate-200 px-8 py-6 space-y-3">
        {/* Gemini Badge */}
        <div className="flex justify-between items-center">
          <div></div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Powered by</span>
            <span className="font-semibold text-slate-700">Gemini</span>
          </div>
        </div>

        {/* Input Area */}
        <div className="flex gap-3">
          <textarea
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyPress={onChatKeyPress}
            placeholder="Type your follow-up question..."
            className="flex-1 p-4 border border-slate-300 rounded-2xl resize-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all max-h-24"
            rows="3"
          />
          <button
            onClick={onSendMessage}
            disabled={!chatInput.trim() || isAiThinking}
            className="px-6 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed text-white rounded-2xl transition-colors flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InsightDeskUI;
