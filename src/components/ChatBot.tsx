import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  X, 
  Send, 
  FileText, 
  TrendingUp, 
  Award, 
  Lightbulb,
  User,
  Bot
} from 'lucide-react';

interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      message: 'Hi! I\'m your Resume AI Assistant. I can help you with resume improvements, career advice, and ATS optimization tips. How can I help you today?',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  const quickActions = [
    { icon: FileText, label: 'Resume Tips', message: 'What are the best resume writing tips?' },
    { icon: TrendingUp, label: 'ATS Score', message: 'How can I improve my ATS score?' },
    { icon: Award, label: 'Skills', message: 'What skills should I add to my resume?' },
    { icon: Lightbulb, label: 'Career Advice', message: 'Give me career advancement advice' }
  ];

  const handleSendMessage = (message: string = inputMessage) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: message.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse = generateBotResponse(message);
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: botResponse,
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('ats') || lowerMessage.includes('score')) {
      return 'To improve your ATS score: 1) Use relevant keywords from job descriptions 2) Use standard section headings 3) Avoid complex formatting 4) Include quantifiable achievements 5) Use industry-standard fonts like Arial or Calibri. Would you like specific tips for your industry?';
    }
    
    if (lowerMessage.includes('resume') && lowerMessage.includes('tips')) {
      return 'Here are key resume tips: 1) Keep it to 1-2 pages 2) Use bullet points for achievements 3) Start bullets with action verbs 4) Quantify your accomplishments 5) Tailor for each job application 6) Include relevant keywords 7) Proofread carefully. What specific area would you like to focus on?';
    }
    
    if (lowerMessage.includes('skill') || lowerMessage.includes('skills')) {
      return 'Focus on these high-demand skills: Technical Skills: Programming languages, cloud platforms, data analysis tools. Soft Skills: Leadership, communication, problem-solving, project management. Industry-specific certifications are also valuable. What\'s your target role?';
    }
    
    if (lowerMessage.includes('career') || lowerMessage.includes('advice')) {
      return 'Career advancement tips: 1) Continuously learn new skills 2) Build a strong professional network 3) Seek mentorship opportunities 4) Take on challenging projects 5) Document your achievements 6) Stay updated with industry trends. What stage are you at in your career?';
    }
    
    if (lowerMessage.includes('interview')) {
      return 'Interview preparation tips: 1) Research the company thoroughly 2) Practice common questions 3) Prepare STAR method examples 4) Dress appropriately 5) Arrive early 6) Prepare thoughtful questions 7) Follow up with a thank-you email. Need help with specific interview types?';
    }
    
    return 'That\'s a great question! Based on your resume analysis, I recommend focusing on improving your keyword optimization and quantifying your achievements. You can also use our detailed PDF report for more personalized insights. Is there a specific aspect of your career you\'d like to discuss?';
  };

  const handleChatOpen = () => {
    setIsOpen(true);
    // Smooth scroll to second page section
    setTimeout(() => {
      const targetElement = document.querySelector('[data-scroll-target="analysis"]');
      if (targetElement) {
        targetElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }
    }, 300);
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        {/* Floating particles */}
        <div className="absolute -inset-4 opacity-70">
          <div className="absolute top-0 left-0 w-2 h-2 bg-primary/60 rounded-full animate-ping" style={{ animationDelay: '0s' }} />
          <div className="absolute top-4 right-0 w-1 h-1 bg-accent/60 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-0 left-4 w-1.5 h-1.5 bg-primary/40 rounded-full animate-ping" style={{ animationDelay: '2s' }} />
        </div>
        
        <Button
          onClick={handleChatOpen}
          className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 hover:from-slate-800 hover:via-slate-700 hover:to-slate-800 shadow-2xl border border-slate-600/30 backdrop-blur-xl transform hover:scale-105 transition-all duration-500 group overflow-hidden"
          size="icon"
        >
          {/* Background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Circuit pattern background */}
          <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
            <svg className="w-full h-full" viewBox="0 0 80 80" fill="none">
              <path d="M20 20L60 20L60 60L20 60Z" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="25" cy="25" r="2" fill="currentColor" />
              <circle cx="55" cy="25" r="2" fill="currentColor" />
              <circle cx="40" cy="40" r="3" fill="currentColor" />
              <path d="M25 25L40 40L55 25" stroke="currentColor" strokeWidth="0.5" />
            </svg>
          </div>
          
          {/* Brain Icon */}
          <div className="relative z-10">
            <div className="w-12 h-12 bg-gradient-to-br from-slate-700/80 to-slate-600 rounded-xl flex items-center justify-center border border-slate-500/30 shadow-lg group-hover:shadow-blue-400/25 transition-all duration-500">
              <img 
                src="/src/assets/brain-icon.png" 
                alt="AI Brain" 
                className="w-8 h-8 filter brightness-0 invert opacity-90 group-hover:opacity-100 transition-opacity duration-500"
              />
            </div>
          </div>
          
          {/* Ripple effect */}
          <div className="absolute inset-0 rounded-2xl border-2 border-primary/0 group-hover:border-primary/30 group-hover:scale-110 transition-all duration-700" />
        </Button>
        
        {/* Status indicator */}
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-full border-2 border-slate-800 flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 h-[500px] flex flex-col bg-background/95 backdrop-blur-xl border border-primary/20 rounded-2xl shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/50 bg-gradient-to-r from-primary/10 to-primary/5 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full flex items-center justify-center border border-primary/20">
            <Bot className="w-5 h-5 text-primary" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full border-2 border-background animate-pulse" />
          </div>
          <div>
            <span className="font-semibold text-sm text-foreground">Resume AI Assistant</span>
            <div className="text-xs text-muted-foreground">Online • Ready to help</div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="w-8 h-8 hover:bg-destructive/20 hover:text-destructive rounded-full"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2 ${
              msg.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 ${
              msg.sender === 'user' 
                ? 'bg-gradient-to-br from-primary to-primary/80 text-primary-foreground border-primary/30' 
                : 'bg-gradient-to-br from-muted to-muted/80 text-foreground border-primary/20'
            }`}>
              {msg.sender === 'user' ? (
                <User className="w-4 h-4" />
              ) : (
                <Bot className="w-4 h-4" />
              )}
            </div>
            <div
              className={`max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-br from-primary to-primary/90 text-primary-foreground ml-auto rounded-br-md'
                  : 'bg-gradient-to-br from-muted/50 to-muted/30 text-foreground border border-border/50 rounded-bl-md'
              }`}
            >
              {msg.message}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="p-3 border-t border-border/50 bg-muted/20">
        <div className="grid grid-cols-2 gap-2 mb-2">
          {quickActions.map((action) => (
            <Button
              key={action.label}
              variant="ghost"
              size="sm"
              className="h-9 justify-start text-xs hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 rounded-xl transition-all duration-200"
              onClick={() => handleSendMessage(action.message)}
            >
              <action.icon className="w-4 h-4 mr-2" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border/50 bg-background/50">
        <div className="flex gap-3">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1 h-10 text-sm rounded-xl border-border/50 bg-background/50 focus:border-primary/50 focus:ring-primary/20"
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          />
          <Button
            size="icon"
            onClick={() => handleSendMessage()}
            disabled={!inputMessage.trim()}
            className="w-10 h-10 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 disabled:opacity-50 transition-all duration-200"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};