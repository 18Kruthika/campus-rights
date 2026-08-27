import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCampusStore } from '../services/store';
import { AI_SUGGESTED_PROMPTS } from '../services/mockData';

export const AIAssistant = () => {
  const { user, policies } = useCampusStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: "msg-init-1",
      sender: "AI",
      timestamp: "Just now",
      content: `Welcome, Scholar **${user.name}**. I am the **Campus Rights AI Assistant**, calibrated on university bylaws, student grievance charters, FERPA confidentiality standards, and the Academic Honor Code.\n\nHow may I assist you with your academic rights, grade dispute procedures, fee challenges, or hearing preparation today?`,
      citations: ["Student Code § 1.5", "Academic Charter Art. 8"]
    }
  ]);

  // Handle URL prompt param
  useEffect(() => {
    const promptFromUrl = searchParams.get('prompt');
    if (promptFromUrl && promptFromUrl.trim()) {
      handleSendMessage(promptFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const generateAIResponse = (userQuestion) => {
    const q = userQuestion.toLowerCase();
    let responseText = "";
    let citations = [];

    if (q.includes('fee') || q.includes('deduction') || q.includes('billing') || q.includes('tuition')) {
      responseText = `### Fee Billing & Auxiliary Levy Rights (Policy § 14-B)\n\nUnder University Financial Governance Standard **POL-14-B**, students are protected against retroactive or unannounced auxiliary assessments:\n\n1. **30-Day Mandatory Notice:** The Bursar cannot levy laboratory, facility, or course surcharges without publishing notice 30 calendar days before fee assessment.\n2. **Provisional Hold Waiver:** When a formal dispute is submitted under Case Registry, academic course registration holds must be provisionally waived pending ombuds review.\n3. **Recommended Immediate Action:** Submit an itemized billing reconciliation request and cite *Bursar Governance Standard § 14-B*.`;
      citations = ["Bursar Governance § 14-B", "Student Financial Code Art. 3"];
    } else if (q.includes('grade') || q.includes('exam') || q.includes('evaluation') || q.includes('rubric')) {
      responseText = `### Academic Evaluation & Grade Dispute Protocol (Charter Art. 8)\n\nUnder the **Fair Academic Evaluation Charter (POL-08-C)**, you hold statutory rights regarding graded submissions:\n\n1. **Right to Rubric Review:** Instructors must provide itemized scoring criteria within 5 business days of request.\n2. **Double-Blind Departmental Review:** If an instructor refuses correction on demonstrably valid solutions, you may petition the Department Chair for an independent faculty re-evaluation.\n3. **Filing Window:** Formal appeals must be lodged within 30 calendar days of final grade publication.`;
      citations = ["Academic Charter Art. 8, Cl. 3", "Faculty Senate Grade Review Protocol"];
    } else if (q.includes('retaliat') || q.includes('whistleblower') || q.includes('safety')) {
      responseText = `### Whistleblower Immunity & Anti-Retaliation (Code § 1.5)\n\nUnder **Policy POL-01-E (Whistleblower Protection)**:\n\n- **Immunity Guarantee:** No faculty member, lab supervisor, or campus administrator may lower scores, revoke assistantships, or withhold letters of recommendation in response to good-faith reports.\n- **Expedited Ombuds Review:** Retaliation claims receive priority hearing within 72 hours under confidential seal.`;
      citations = ["Whistleblower Code § 1.5", "Equal Opportunities Directive 2023"];
    } else if (q.includes('hearing') || q.includes('disciplinary') || q.includes('curfew')) {
      responseText = `### Formal Hearing & Due Process Rights\n\nDuring any formal Academic Integrity or Conduct Hearing:\n\n1. **Right to an Advisor:** You may be accompanied by a faculty advisor, ombudsperson advocate, or student legal counsel.\n2. **Evidence Inspection:** You must be provided with all respondent evidence 48 hours prior to the hearing.\n3. **Right to Written Decision:** Findings and rationale must be furnished in writing within 5 business days.`;
      citations = ["Due Process Code § 4.1", "Residential Life Bylaws § 7.4"];
    } else {
      responseText = `### Institutional Rights Assessment\n\nBased on your inquiry regarding: *"${userQuestion}"*:\n\n- **General Standard of Fair Treatment:** University bylaws require all administrative decisions impacting student status to maintain verifiable documentation and adherence to published guidelines.\n- **Confidential Grievance Redressal:** You have the right to request ombudsperson intervention without notifying other parties until formal intake is concluded.\n\nWould you like me to help draft a formal letter of inquiry or prepare a report draft?`;
      citations = ["Institutional Ombudsperson Charter § 2.1"];
    }

    return { responseText, citations };
  };

  const handleSendMessage = (textToSend) => {
    const text = textToSend || inputPrompt;
    if (!text.trim()) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: "You",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: text
    };

    setMessages(prev => [...prev, userMessage]);
    setInputPrompt('');
    setIsTyping(true);

    setTimeout(() => {
      const { responseText, citations } = generateAIResponse(text);
      const aiMessage = {
        id: `ai-${Date.now()}`,
        sender: "AI",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content: responseText,
        citations
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 900);
  };

  const handleExportChat = () => {
    const transcript = messages.map(m => `[${m.timestamp}] ${m.sender}:\n${m.content}\n`).join('\n---\n\n');
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Campus_Rights_Advisory_Transcript_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="py-6 space-y-6 w-full min-w-0 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-[#c6c6cd]/60 dark:border-[#45464d]/60 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-label-caps text-xs uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
            Institutional Legal & Policy Intelligence
          </span>
          <h1 className="font-display-lg text-2xl sm:text-3xl font-bold text-[#0f172a] dark:text-[#dae2fd] mt-0.5 leading-tight">
            Campus Rights AI Assistant
          </h1>
          <p className="font-body-md text-xs sm:text-sm text-[#45464d] dark:text-[#c6c6cd] mt-0.5">
            Instant guidance on university statutes, grievance procedures, and rights advocacy.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportChat}
            className="px-3.5 py-1.5 bg-[#f0edea] dark:bg-[#1e293b] border border-[#c6c6cd] dark:border-[#45464d] rounded text-xs font-label-caps uppercase text-[#0f172a] dark:text-[#dae2fd] hover:bg-[#eae8e5] flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export Transcript</span>
          </button>
          <button
            onClick={() => navigate('/report')}
            className="px-4 py-1.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded text-xs font-label-caps uppercase tracking-wider hover:opacity-90 flex items-center gap-1.5 transition-opacity"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            <span>File Incident</span>
          </button>
        </div>
      </div>

      {/* 12-Column Grid with viewport-filling height */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full min-w-0">
        {/* Left: Interactive Chat Canvas (8 cols) */}
        <section className="lg:col-span-8 min-w-0 flex flex-col h-[calc(100vh-14rem)] min-h-[480px] max-h-[800px] bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md shadow-xs overflow-hidden">
          {/* Suggested Prompt Chips */}
          <div className="p-3 bg-[#f6f3f0] dark:bg-[#131b2e] border-b border-[#c6c6cd]/50 overflow-x-auto flex items-center space-x-2 shrink-0">
            <span className="font-label-caps text-[10px] uppercase tracking-wider text-[#76777d] whitespace-nowrap pl-1">
              Suggested:
            </span>
            {AI_SUGGESTED_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="whitespace-nowrap px-2.5 py-1 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 rounded-full text-[11px] font-metadata text-[#0f172a] dark:text-[#dae2fd] hover:border-[#0f172a] transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6 min-w-0">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${
                  msg.sender === 'You' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    msg.sender === 'You'
                      ? 'bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e]'
                      : 'bg-[#f8dd98] text-[#746128]'
                  }`}
                >
                  {msg.sender === 'You' ? (
                    <span className="material-symbols-outlined text-[18px]">person</span>
                  ) : (
                    <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                  )}
                </div>

                <div
                  className={`max-w-xl min-w-0 rounded-md p-4 space-y-2 text-xs sm:text-sm font-body-md leading-relaxed break-words ${
                    msg.sender === 'You'
                      ? 'bg-[#0f172a] text-[#ffffff] dark:bg-[#dae2fd] dark:text-[#131b2e]'
                      : 'bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/70 dark:border-[#45464d]/70 text-[#1c1c1a] dark:text-[#e2e2e5]'
                  }`}
                >
                  <div className="flex justify-between items-center text-[10px] opacity-70 mb-1 font-metadata">
                    <span className="font-semibold">{msg.sender}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-[#c6c6cd]/40 dark:border-[#45464d]/40 flex flex-wrap gap-1.5 items-center">
                      <span className="font-label-caps text-[9px] uppercase tracking-wider text-[#6f5c24] dark:text-[#fbe09b]">
                        Citations:
                      </span>
                      {msg.citations.map((cite, cIdx) => (
                        <span
                          key={cIdx}
                          className="px-2 py-0.5 bg-[#f0edea] dark:bg-[#1e293b] text-[#0f172a] dark:text-[#dae2fd] rounded text-[10px] font-mono border border-[#c6c6cd]/40"
                        >
                          {cite}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-[#f8dd98] text-[#746128] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                </div>
                <div className="p-3.5 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd] rounded-md text-xs font-metadata text-[#76777d] flex items-center space-x-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-[#6f5c24] animate-bounce"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-[#6f5c24] animate-bounce delay-100"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-[#6f5c24] animate-bounce delay-200"></span>
                  <span className="pl-1">Consulting Institutional Policy Database...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#f6f3f0] dark:bg-[#131b2e] border-t border-[#c6c6cd]/60 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask any question about university policies, hearings, grade disputes, or billing..."
              className="flex-1 px-4 py-2.5 bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded text-sm text-[#1c1c1a] dark:text-[#e2e2e5] placeholder:text-[#76777d] focus:outline-none focus:border-[#0f172a]"
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isTyping}
              className="px-5 py-2.5 bg-[#0f172a] dark:bg-[#dae2fd] text-[#ffffff] dark:text-[#131b2e] rounded font-label-caps text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5 transition-opacity shrink-0"
            >
              <span>Transmit</span>
              <span className="material-symbols-outlined text-[16px]">send</span>
            </button>
          </form>
        </section>

        {/* Right: Policy Citation & Code Reference Library (4 cols) */}
        <aside className="lg:col-span-4 min-w-0 h-[calc(100vh-14rem)] min-h-[480px] max-h-[800px] flex flex-col bg-[#ffffff] dark:bg-[#1e1f23] border border-[#c6c6cd] dark:border-[#45464d] rounded-md p-6 shadow-xs overflow-hidden">
          <div className="border-b border-[#c6c6cd]/50 pb-2 shrink-0 mb-3">
            <span className="font-label-caps text-[10px] uppercase tracking-widest text-[#6f5c24] dark:text-[#fbe09b]">
              Statute Reference
            </span>
            <h3 className="font-headline-lg text-lg font-bold text-[#0f172a] dark:text-[#dae2fd]">
              Campus Policy Library
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {policies.map((p) => (
              <div
                key={p.code}
                className="p-3 bg-[#fcf9f6] dark:bg-[#131b2e] border border-[#c6c6cd]/60 dark:border-[#45464d]/60 rounded hover:border-[#0f172a] transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-mono text-xs font-bold text-[#0f172a] dark:text-[#dae2fd]">
                    {p.code}
                  </span>
                  <span className="text-[10px] font-label-caps uppercase bg-[#f8dd98]/40 text-[#746128] px-1.5 py-0.5 rounded">
                    {p.category}
                  </span>
                </div>
                <h4 className="font-body-md text-xs font-semibold text-[#0f172a] dark:text-[#dae2fd] mb-1">
                  {p.title}
                </h4>
                <p className="font-metadata text-[11px] text-[#45464d] dark:text-[#c6c6cd] leading-relaxed">
                  {p.summary}
                </p>
                <div className="mt-2 pt-2 border-t border-[#c6c6cd]/30 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-[#76777d]">{p.citation}</span>
                  <button
                    onClick={() => handleSendMessage(`Tell me more about ${p.code} (${p.title}) and how scholars can apply it.`)}
                    className="text-[#6f5c24] dark:text-[#fbe09b] font-semibold hover:underline"
                  >
                    Ask AI →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
