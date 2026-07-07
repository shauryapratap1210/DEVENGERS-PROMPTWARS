import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Moon, 
  Sun, 
  MessageSquareCode, 
  Briefcase, 
  Heart, 
  Navigation, 
  Users, 
  UserCheck, 
  Award,
  ChevronRight,
  BookOpen,
  Send
} from 'lucide-react'
import { useThemeContext } from './context/ThemeContext'
import type { LifeEvent, LifeEventId } from './types'

const LIFE_EVENTS: LifeEvent[] = [
  {
    id: 'marriage',
    title: 'Marriage & Family',
    description: 'Update marital status, merge Aadhaar details, request marriage registration certificates, and add dependents.',
    icon: 'Heart',
    popularProcedures: ['Marriage Certificate Registration', 'Aadhaar Surname Update', 'Joint Bank Account Declaration']
  },
  {
    id: 'retirement',
    title: 'Retirement & Pension',
    description: 'Transition smoothly into retirement with digital life certificates, pension scheme filing, and senior health benefits.',
    icon: 'Award',
    popularProcedures: ['Jeevan Pramaan Digital Life Certificate', 'EPFO Pension Claims', 'Senior Citizen Card Application']
  },
  {
    id: 'business_launch',
    title: 'Business & Startups',
    description: 'Form a legal entity, register under GST, apply for MSME Udyam, and acquire state municipal trade licenses.',
    icon: 'Briefcase',
    popularProcedures: ['GSTIN Registration', 'MSME Udyam Registration', 'Shops & Establishment Act License']
  },
  {
    id: 'relocation',
    title: 'Relocation & Address',
    description: 'Relocating to another state? Update all address directories in one place and handle vehicle re-registration.',
    icon: 'Navigation',
    popularProcedures: ['Aadhaar Address Update', 'Vahan Vehicle State Re-registration', 'Gas Connection Transfer']
  },
  {
    id: 'birth',
    title: 'Birth & Children',
    description: 'Register newborn birth certificates, apply for Bal Aadhaar card, and explore central child development schemes.',
    icon: 'Users',
    popularProcedures: ['Birth Registration Certificate', 'Bal Aadhaar Card (Under 5)', 'Sukanya Samriddhi Yojana Account']
  },
  {
    id: 'name_change',
    title: 'Legal Name Change',
    description: 'Draft official gazette notifications, format affidavit declarations, and broadcast updates to identity documents.',
    icon: 'UserCheck',
    popularProcedures: ['Gazette Name Change Notification', 'Aadhaar & PAN Name Sync', 'Passport Name Correction Reissue']
  }
]

const SAMPLE_PROMPTS = [
  {
    text: "I recently married. What Aadhaar updates and state documents do I need to file?",
    icon: "💍"
  },
  {
    text: "How do I register a new proprietary IT business in Maharashtra with MSME benefits?",
    icon: "🏢"
  },
  {
    text: "My father is retiring from the private sector. How do we start his EPS-95 pension?",
    icon: "👴"
  }
]

export default function App() {
  const { toggleTheme, isDark } = useThemeContext()
  const [promptText, setPromptText] = useState('')
  const [selectedEvent, setSelectedEvent] = useState<LifeEventId | null>(null)
  const [simulatedChatOpen, setSimulatedChatOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant', text: string }>>([
    { role: 'assistant', text: "Namaste! I am JeevanAI, your dedicated government workflow assistant. Let me know what life change you are going through, and I will outline and pre-fill your official documentation." }
  ])

  const handlePromptClick = (text: string) => {
    setPromptText(text)
  }

  const handleSendPrompt = (textToSubmit?: string) => {
    const finalVal = textToSubmit || promptText
    if (!finalVal.trim()) return

    const userMessage = { role: 'user' as const, text: finalVal }
    setChatHistory(prev => [...prev, userMessage])
    setPromptText('')
    setSimulatedChatOpen(true)

    // Simulate AI response
    setTimeout(() => {
      setChatHistory(prev => [
        ...prev,
        {
          role: 'assistant' as const,
          text: `I've analyzed your query regarding "${finalVal}". Under Indian administrative guidelines, this requires filing 3 specific forms. Would you like me to pull up the draft forms from DigiLocker and map out your step-by-step procedure?`
        }
      ])
    }, 1200)
  }

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Heart': return <Heart className="w-6 h-6 text-rose-500" />
      case 'Award': return <Award className="w-6 h-6 text-amber-500" />
      case 'Briefcase': return <Briefcase className="w-6 h-6 text-blue-500" />
      case 'Navigation': return <Navigation className="w-6 h-6 text-teal-500" />
      case 'Users': return <Users className="w-6 h-6 text-purple-500" />
      case 'UserCheck': return <UserCheck className="w-6 h-6 text-emerald-500" />
      default: return <Sparkles className="w-6 h-6 text-indigo-500" />
    }
  }

  return (
    <div className={`min-h-screen ${isDark ? 'dark bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'} font-sans antialiased transition-colors duration-300`}>
      {/* Top Banner (Digital India) */}
      <div className="bg-gradient-to-r from-blue-700 via-sky-600 to-teal-600 text-white text-[11px] sm:text-xs py-1.5 px-4 font-poppins flex justify-between items-center tracking-wide font-medium shadow-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Official Digital India Citizens Sandboxed Portal Concept</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="opacity-90 hidden md:inline">Secure 256-bit SSL</span>
          <span>Ministry of Electronics & IT</span>
        </div>
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full glassmorphism dark:glassmorphism-dark transition-all border-b border-white/20 dark:border-slate-800/40 shadow-sm backdrop-blur-md">
        <div className="container max-w-7xl mx-auto h-16 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white shadow-md relative overflow-hidden group">
              <span className="font-bold text-lg font-poppins tracking-wider select-none">J</span>
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-poppins font-extrabold text-lg sm:text-xl tracking-tight text-gradient-primary">JeevanAI</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 font-poppins font-semibold border border-blue-200 dark:border-blue-800/30">Beta</span>
              </div>
              <p className="text-[9px] font-sans text-slate-500 dark:text-slate-400 -mt-1 tracking-wider uppercase font-semibold">Government Workflow Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors shadow-sm"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-4.5 h-4.5 text-yellow-500" /> : <Moon className="w-4.5 h-4.5 text-blue-600" />}
            </button>
            <button className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold font-poppins rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 active:scale-95 transition-all shadow-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Link DigiLocker</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="container max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        
        {/* Hero Area */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-550/10 text-blue-600 dark:text-blue-400 text-xs font-semibold font-poppins mb-6 border border-blue-200/50 dark:border-blue-900/30 shadow-sm bg-white dark:bg-slate-900/80"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-500 animate-pulse" />
            <span>AI-Driven Public Service Simplifier</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4.5xl sm:text-5.5xl font-poppins font-extrabold tracking-tight leading-[1.1] mb-6"
          >
            Life Changes.<br />
            <span className="text-gradient-primary">We Handle The Government Work.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-500 dark:text-slate-400 font-sans max-w-2xl mx-auto leading-relaxed"
          >
            Experience a modern AI platform modeled on Apple's design simplicity, DigiLocker integration, and ChatGPT-style interactions. Make government bureaucracy a thing of the past.
          </motion.p>
        </div>

        {/* ChatGPT Prompts Box (ChatGPT + Apple Style) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-3xl mx-auto mb-20"
        >
          <div className="relative rounded-2.5xl p-1 bg-gradient-to-r from-blue-500/20 via-teal-500/20 to-indigo-500/20 shadow-premium dark:shadow-slate-950/50">
            <div className="bg-white dark:bg-slate-900 rounded-[22px] p-4.5 md:p-6 border border-white/60 dark:border-slate-800">
              <div className="flex items-start gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-4">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-slate-800/80 text-blue-600 dark:text-blue-400 mt-0.5">
                  <Sparkles className="w-5 h-5 text-gradient-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-poppins font-semibold text-sm text-slate-800 dark:text-slate-200">Start your documentation route</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Ask JeevanAI any question about municipal, state, or central processes.</p>
                </div>
              </div>

              {/* Chat Input */}
              <div className="relative flex items-center">
                <input 
                  type="text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendPrompt()
                  }}
                  placeholder="Tell JeevanAI what life event you are going through (e.g. Marriage, business)..."
                  className="w-full bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm sm:text-base rounded-2xl pl-4 pr-14 py-3.5 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-all font-sans text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 shadow-inner"
                />
                <button 
                  onClick={() => handleSendPrompt()}
                  className="absolute right-2 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white transition-all shadow-sm active:scale-95 flex items-center justify-center"
                >
                  <Send className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Suggestion Prompts */}
              <div className="mt-4 pt-2">
                <p className="text-[11px] font-poppins font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">Or try these scenarios:</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {SAMPLE_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePromptClick(prompt.text)}
                      className="text-left p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-900 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-blue-50/20 dark:hover:bg-blue-950/10 transition-all text-xs text-slate-650 dark:text-slate-350 cursor-pointer flex gap-2 font-medium"
                    >
                      <span className="text-base select-none">{prompt.icon}</span>
                      <span className="flex-1 leading-snug line-clamp-2">{prompt.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Life Events Grid Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 max-w-6xl mx-auto gap-4">
          <div>
            <h2 className="text-2.5xl font-poppins font-bold tracking-tight">Structured Life Events Directories</h2>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Select a category below to explore pre-assembled document checklist packages.</p>
          </div>
          <div className="flex gap-2">
            <span className="text-xs font-semibold py-1.5 px-3.5 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-teal-500" />
              <span>6 Primary Sectors Configured</span>
            </span>
          </div>
        </div>

        {/* Life Events Cards Grid (Apple & Glassmorphism Style) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-20">
          {LIFE_EVENTS.map((event, idx) => {
            const isSelected = selectedEvent === event.id
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="group relative cursor-pointer"
                onClick={() => setSelectedEvent(isSelected ? null : event.id)}
              >
                <div className={`h-full rounded-2.5xl border p-6.5 bg-white dark:bg-slate-900/80 transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                  isSelected 
                    ? 'border-teal-500 dark:border-teal-500/80 ring-2 ring-teal-500/10 shadow-premium' 
                    : 'border-slate-200/80 dark:border-slate-800/60 hover:border-slate-350 dark:hover:border-slate-700/80 hover:shadow-premium'
                }`}>
                  {/* Decorative card background gradient */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/5 to-teal-500/5 rounded-full -mr-8 -mt-8 group-hover:scale-125 transition-transform duration-500"></div>

                  <div>
                    <div className="flex justify-between items-start mb-5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-850">
                        {getIconComponent(event.icon)}
                      </div>
                      <ChevronRight className={`w-5 h-5 text-slate-300 group-hover:text-slate-550 transition-all duration-300 ${isSelected ? 'rotate-90 text-teal-500' : ''}`} />
                    </div>

                    <h3 className="text-lg font-poppins font-bold text-slate-800 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {event.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {event.description}
                    </p>
                  </div>

                  {/* Accordion content inside card */}
                  <div className="mt-5">
                    <AnimatePresence initial={false}>
                      {isSelected ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden border-t border-slate-100 dark:border-slate-800/80 pt-4"
                        >
                          <p className="text-[10px] font-poppins font-bold uppercase tracking-wider text-teal-650 dark:text-teal-400 mb-2">Automated Digital Workflows:</p>
                          <ul className="space-y-1.5">
                            {event.popularProcedures.map((proc, pIdx) => (
                              <li 
                                key={pIdx}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleSendPrompt(`I need to start the process for "${proc}" under ${event.title}.`)
                                }} 
                                className="text-[11.5px] font-medium text-slate-650 dark:text-slate-350 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 py-0.5 cursor-pointer"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                <span className="flex-1 truncate">{proc}</span>
                                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-blue-500 transition-opacity" />
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      ) : (
                        <div className="text-[11px] font-poppins font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <span>{event.popularProcedures.length} workflows pre-mapped</span>
                          <span>•</span>
                          <span className="underline group-hover:text-blue-500">Expand</span>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Security & Reliability Section */}
        <div className="max-w-5xl mx-auto rounded-3xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 p-8 flex flex-col md:flex-row items-center gap-8 shadow-sm">
          <div className="w-16 h-16 rounded-2.5xl bg-gradient-to-br from-teal-500 to-emerald-400 flex items-center justify-center text-white shrink-0 shadow-md">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="font-poppins font-bold text-lg mb-1">State-Grade Privacy & DigiLocker Security</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              JeevanAI does not store your private identity credentials. Through DigiLocker API sandboxing and zero-knowledge data transfers, your official documentation is retrieved, pre-filled, and submitted directly to governmental databases securely.
            </p>
          </div>
          <div className="shrink-0 flex flex-row md:flex-col gap-3">
            <div className="text-center bg-white dark:bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-850 shadow-sm">
              <p className="text-[9px] uppercase tracking-wider font-poppins font-bold text-slate-400">Security Standard</p>
              <p className="text-xs font-extrabold text-blue-600 dark:text-blue-400 mt-0.5">ISO 27001 Compliant</p>
            </div>
            <div className="text-center bg-white dark:bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-200/60 dark:border-slate-850 shadow-sm">
              <p className="text-[9px] uppercase tracking-wider font-poppins font-bold text-slate-400">Data Transfer</p>
              <p className="text-xs font-extrabold text-teal-650 dark:text-teal-400 mt-0.5">TLS 1.3 Encryption</p>
            </div>
          </div>
        </div>

      </main>

      {/* Floating Simulated AI Chat Panel (ChatGPT Panel) */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setSimulatedChatOpen(!simulatedChatOpen)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white flex items-center justify-center shadow-lg hover:shadow-xl active:scale-95 transition-all relative group cursor-pointer border border-white/20"
          aria-label="Toggle chatbot"
        >
          {simulatedChatOpen ? (
            <span className="font-bold text-xl select-none">×</span>
          ) : (
            <MessageSquareCode className="w-6 h-6" />
          )}
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-white dark:border-slate-950 rounded-full"></span>
          
          {/* Tooltip */}
          <span className="absolute right-16 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-poppins font-medium shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none hidden sm:inline">
            Need prompt support? Ask JeevanAI
          </span>
        </button>

        {/* Chat Drawer */}
        <AnimatePresence>
          {simulatedChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="absolute bottom-18 right-0 w-88 sm:w-96 h-120 rounded-2.5xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Chat Header */}
              <div className="bg-slate-900 text-white p-4.5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                  <div>
                    <h4 className="font-poppins font-bold text-xs">JeevanAI Digital Officer</h4>
                    <p className="text-[9px] text-slate-400">Available 24/7 for citizen guidance</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-poppins bg-blue-900/80 text-blue-200 border border-blue-800/40 px-2 py-0.5 rounded-full font-semibold">Active Portal</span>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/20">
                {chatHistory.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs font-sans shadow-sm leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none' 
                        : 'bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-800/60 text-slate-800 dark:text-slate-100 rounded-bl-none'
                    }`}>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input Area */}
              <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="relative flex items-center">
                  <input
                    type="text"
                    placeholder="Type your response..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:ring-1.5 focus:ring-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const target = e.target as HTMLInputElement
                        handleSendPrompt(target.value)
                        target.value = ''
                      }
                    }}
                  />
                  <button 
                    onClick={(e) => {
                      const inputEl = e.currentTarget.previousSibling as HTMLInputElement
                      handleSendPrompt(inputEl.value)
                      inputEl.value = ''
                    }}
                    className="absolute right-1.5 p-1.5 rounded-lg text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-[8px] text-center text-slate-400 dark:text-slate-500 mt-2 font-poppins">
                  Powered by National e-Governance Division (NEGD) Sandbox API
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-900 bg-slate-100/40 dark:bg-slate-950/40 py-12 px-4 sm:px-6">
        <div className="container max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-teal-500 flex items-center justify-center text-white">
              <span className="font-bold text-sm font-poppins">J</span>
            </div>
            <div>
              <p className="font-poppins font-bold text-sm">JeevanAI</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Transforming public paperwork into intelligent micro-services.</p>
            </div>
          </div>

          <div className="text-center md:text-right">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">
              Disclaimer: This application is a mock UX project mapping the administrative portals of the Government of India.
            </p>
            <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1">
              © 2026 JeevanAI Services. Designed with Apple & ChatGPT design principles.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
