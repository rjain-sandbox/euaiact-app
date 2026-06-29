import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  ArrowLeft, 
  ArrowRight, 
  RotateCcw, 
  Check, 
  Copy, 
  Download, 
  Trash2, 
  History, 
  Info, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  FileCheck2, 
  TrendingUp, 
  BookOpen, 
  AlertTriangle,
  Shield
} from 'lucide-react';
import { RiskCategory, Question, SavedAssessment } from './types';
import { 
  COMPLIANCE_QUESTIONS, 
  evaluateAssessment, 
  getRiskBadgeColor, 
  getRiskBorderColor, 
  getRiskTextColor 
} from './data';

export default function App() {
  // State for user system details
  const [systemName, setSystemName] = useState<string>('');
  const [systemDescription, setSystemDescription] = useState<string>('');
  
  // Quiz Wizard State
  const [currentStep, setCurrentStep] = useState<number>(0); // 0 = Intro, 1 to 10 = Questions, 11 = Results
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<'requirements' | 'recommendations' | 'comparison'>('requirements');
  const [expandedLearnMore, setExpandedLearnMore] = useState<boolean>(false);
  const [copySuccess, setCopySuccess] = useState<boolean>(false);
  
  // History list
  const [savedAssessments, setSavedAssessments] = useState<SavedAssessment[]>([]);
  const [viewingSavedId, setViewingSavedId] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    const history = localStorage.getItem('eu_ai_act_assessments');
    if (history) {
      try {
        setSavedAssessments(JSON.parse(history));
      } catch (e) {
        console.error('Error parsing local storage history', e);
      }
    }
  }, []);

  // Save assessment to history helper
  const saveAssessmentToHistory = (finalAnswers: Record<number, boolean>) => {
    const finalResult = evaluateAssessment(finalAnswers);
    const newAssessment: SavedAssessment = {
      id: Math.random().toString(36).substring(2, 9),
      systemName: systemName.trim() || "Unnamed AI System",
      systemDescription: systemDescription.trim() || "No description provided.",
      date: new Date().toLocaleDateString(undefined, { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      answers: { ...finalAnswers },
      result: finalResult
    };

    const updated = [newAssessment, ...savedAssessments];
    setSavedAssessments(updated);
    localStorage.setItem('eu_ai_act_assessments', JSON.stringify(updated));
  };

  // Delete saved assessment helper
  const deleteSavedAssessment = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAssessments.filter(item => item.id !== id);
    setSavedAssessments(updated);
    localStorage.setItem('eu_ai_act_assessments', JSON.stringify(updated));
    if (viewingSavedId === id) {
      setViewingSavedId(null);
    }
  };

  // Option select trigger
  const handleAnswerSelect = (questionId: number, answer: boolean) => {
    const updatedAnswers = { ...answers, [questionId]: answer };
    setAnswers(updatedAnswers);
    setExpandedLearnMore(false);

    // Automatically transition to next question or final results screen
    if (currentStep < 10) {
      setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, 350);
    } else {
      setTimeout(() => {
        saveAssessmentToHistory(updatedAnswers);
        setCurrentStep(11); // go to results
      }, 450);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setExpandedLearnMore(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < 10) {
      if (answers[currentStep] === undefined) {
        return; // wait for answer or toggle
      }
      setCurrentStep(prev => prev + 1);
      setExpandedLearnMore(false);
    } else if (currentStep === 10) {
      saveAssessmentToHistory(answers);
      setCurrentStep(11);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSystemName('');
    setSystemDescription('');
    setCurrentStep(0);
    setViewingSavedId(null);
  };

  // Quick jump to historical assessment
  const handleViewHistoryItem = (item: SavedAssessment) => {
    setSystemName(item.systemName);
    setSystemDescription(item.systemDescription);
    setAnswers(item.answers);
    setViewingSavedId(item.id);
    setCurrentStep(11); // jump to results
  };

  // Get active question details
  const activeQuestion: Question | undefined = COMPLIANCE_QUESTIONS.find(q => q.id === currentStep);

  // Compute live real-time analysis for HUD
  const liveResult = evaluateAssessment(answers);

  // Raw report copy/download generator
  const generateTextReport = (assessmentName: string, desc: string, ans: Record<number, boolean>) => {
    const result = evaluateAssessment(ans);
    let text = `====================================================\n`;
    text += `EU AI ACT RISK ASSESSMENT REPORT\n`;
    text += `====================================================\n\n`;
    text += `System Name: ${assessmentName || 'Unnamed AI System'}\n`;
    text += `Scope Description: ${desc || 'Not provided'}\n`;
    text += `Date of Assessment: ${new Date().toLocaleDateString()}\n\n`;
    text += `----------------------------------------------------\n`;
    text += `CLASSIFICATION RESULT: ${result.overallCategory.toUpperCase()} RISK\n`;
    text += `Estimated Regulatory Compliance Burden: ${result.regulatoryBurdenScore}%\n`;
    text += `----------------------------------------------------\n\n`;
    
    text += `TRIGGERED CRITERIA CLASSIFIERS:\n`;
    if (result.triggeredQuestions.length === 0) {
      text += `- No specific risk factors triggered. System is subject to Minimal/No Risk protocols.\n`;
    } else {
      result.triggeredQuestions.forEach((t, index) => {
        text += `${index + 1}. Q#${t.questionId}: ${t.subCategory}\n`;
        text += `   [Tier: ${t.category.toUpperCase()}] | Reference: ${t.articleReference}\n`;
        text += `   Triggering Aspect: "${t.questionText}"\n\n`;
      });
    }

    text += `\nMANDATORY LEGAL OBLIGATIONS (EU AI ACT):\n`;
    result.complianceRequirements.forEach((req, idx) => {
      text += `[ ] ${idx + 1}. ${req}\n`;
    });

    text += `\nRECOMMENDED ACTION PLAN:\n`;
    result.recommendations.forEach((rec, idx) => {
      text += `[*] ${idx + 1}. ${rec}\n`;
    });

    text += `\n\n====================================================\n`;
    text += `Disclaimer: This assessment report is for informational purposes only and does not constitute formal legal counsel. Seek professional compliance guidance for certification.\n`;
    text += `====================================================\n`;
    return text;
  };

  const handleCopyReport = () => {
    const text = generateTextReport(systemName, systemDescription, answers);
    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleDownloadReport = () => {
    const text = generateTextReport(systemName, systemDescription, answers);
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `EU_AI_Act_Report_${(systemName || "System").replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased flex flex-col selection:bg-blue-100">
      
      {/* Top Navigation - Geometric Balance style */}
      <nav className="h-20 bg-white border-b border-slate-200 px-6 sm:px-12 flex items-center justify-between shrink-0 sticky top-0 z-40">
        <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
          <div className="w-8 h-8 bg-blue-600 rounded-none flex items-center justify-center text-white font-bold text-xs tracking-tight">
            EU
          </div>
          <span className="font-bold tracking-tight text-sm sm:text-base font-display text-slate-900 uppercase">
            AI Act Compliance Monitor
          </span>
        </div>

        <div className="flex items-center gap-6">
          {/* Progress Blocks in Header for active assessment */}
          {currentStep >= 1 && currentStep <= 10 && (
            <div className="hidden md:flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-display">
                Assessment Progress
              </span>
              <div className="flex gap-1 mt-1.5">
                {COMPLIANCE_QUESTIONS.map((q) => {
                  const isCurrent = q.id === currentStep;
                  const isAnswered = answers[q.id] !== undefined;
                  return (
                    <div
                      key={q.id}
                      className={`w-4 h-1.5 transition-all duration-300 ${
                        isCurrent 
                          ? 'bg-blue-600' 
                          : isAnswered
                            ? 'bg-slate-800'
                            : 'bg-slate-200'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {currentStep > 0 && (
            <button 
              onClick={handleReset}
              className="px-4 py-2 border border-slate-300 rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-all text-slate-700 cursor-pointer"
            >
              Exit Assessment
            </button>
          )}
        </div>
      </nav>

      {/* Main Grid: Responsive split screen layout */}
      <div className="flex-grow flex flex-col md:flex-row">
        
        {/* Sidebar: Live Risk Tracking - standard "Geometric Balance" layout */}
        <aside className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-8 sm:p-10 flex flex-col shrink-0 justify-between">
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 font-display">
              Live Risk Projection
            </h3>
            
            <div className="space-y-6">
              {/* Prohibited Tier */}
              <div className={`flex items-start gap-4 transition-all duration-300 ${
                liveResult.overallCategory === 'unacceptable' ? 'opacity-100 border-l-2 border-red-600 pl-4 -ml-4' : 'opacity-40'
              }`}>
                <div className="w-10 h-10 border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 rounded-none">
                  <div className="w-2.5 h-2.5 bg-red-600 rotate-45"></div>
                </div>
                <div>
                  <p className="font-bold text-sm leading-none text-slate-900 font-display">Prohibited</p>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Unacceptable threat level to safety & human rights.
                  </p>
                </div>
              </div>

              {/* High Risk Tier */}
              <div className={`flex items-start gap-4 transition-all duration-300 ${
                liveResult.overallCategory === 'high' ? 'opacity-100 border-l-2 border-amber-500 pl-4 -ml-4' : 'opacity-40'
              }`}>
                <div className="w-10 h-10 border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 rounded-none">
                  <div className="w-3.5 h-3.5 bg-amber-500"></div>
                </div>
                <div>
                  <p className="font-bold text-sm leading-none text-slate-900 font-display">High Risk</p>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Significant harm potential. Requires rigorous conformity reviews.
                  </p>
                </div>
              </div>

              {/* Limited Risk Tier */}
              <div className={`flex items-start gap-4 transition-all duration-300 ${
                liveResult.overallCategory === 'limited' ? 'opacity-100 border-l-2 border-blue-600 pl-4 -ml-4' : 'opacity-40'
              }`}>
                <div className="w-10 h-10 border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 rounded-none">
                  <div className="w-3.5 h-3.5 border-2 border-blue-600"></div>
                </div>
                <div>
                  <p className="font-bold text-sm leading-none text-slate-900 font-display">Limited Risk</p>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Chatbots & generative models. Bound by transparency disclaimers.
                  </p>
                </div>
              </div>

              {/* Minimal Risk Tier */}
              <div className={`flex items-start gap-4 transition-all duration-300 ${
                liveResult.overallCategory === 'minimal' ? 'opacity-100 border-l-2 border-emerald-500 pl-4 -ml-4' : 'opacity-40'
              }`}>
                <div className="w-10 h-10 border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 rounded-none">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                </div>
                <div>
                  <p className="font-bold text-sm leading-none text-slate-900 font-display">Minimal Risk</p>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Standard inventory, games or filters. Fully exempt from mandates.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Active indicator box at the bottom of sidebar */}
          <div className="mt-8 p-5 bg-slate-50 border border-slate-200/80 rounded-none">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-display mb-1.5">
              Live Tracker Indicator
            </p>
            <p className="text-xs leading-relaxed italic text-slate-600 font-sans">
              {currentStep === 0 && "Configure system details to start tracking compliance triggers in real time."}
              {currentStep >= 1 && currentStep <= 10 && `Currently evaluating Question ${currentStep}. Current diagnosis projection falls under: ${liveResult.overallCategory.toUpperCase()} RISK.`}
              {currentStep === 11 && `Assessment completed for "${systemName || "System"}" yielding a final ${liveResult.overallCategory.toUpperCase()} RISK tier.`}
            </p>
          </div>
        </aside>

        {/* Right Section Area: Content and Workflows */}
        <section className="flex-1 p-6 sm:p-12 md:p-16 flex flex-col justify-center bg-slate-50 overflow-y-auto">
          
          <AnimatePresence mode="wait">
            
            {/* STEP 0: Landing / Setup Intro */}
            {currentStep === 0 && (
              <motion.div
                key="landing-grid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start w-full max-w-5xl mx-auto"
              >
                {/* Left Column: Visual Introduction */}
                <div className="xl:col-span-7 space-y-6">
                  <div className="inline-block px-2.5 py-1.5 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest font-mono">
                    Official EU AI Act Assessment Standard
                  </div>

                  <h2 className="text-4xl sm:text-5xl font-light text-slate-800 leading-tight font-display">
                    Identify Your <span className="font-semibold text-slate-900">Regulatory Risk Tier</span>
                  </h2>

                  <p className="text-slate-600 text-base leading-relaxed">
                    The European Union Artificial Intelligence Act imposes tiered legal requirements depending on the operational scope of your AI system. Use this interactive 10-question analyzer to determine your exact risk category, mandatory compliance directives, and maximum fine risk.
                  </p>

                  {/* Grid showing risk tags */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                    <div className="bg-white border-2 border-slate-200 p-5 rounded-none flex items-start gap-3">
                      <div className="w-2.5 h-2.5 bg-red-600 rotate-45 shrink-0 mt-1"></div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 font-display uppercase tracking-wider">Unacceptable</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-normal">Cognitive exploitation, social scores, biometric categorization. Strictly prohibited.</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-200 p-5 rounded-none flex items-start gap-3">
                      <div className="w-3 h-3 bg-amber-500 shrink-0 mt-0.5"></div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 font-display uppercase tracking-wider">High Risk</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-normal">Critical infrastructure, HR hiring, grading admissions, emergency routing.</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-200 p-5 rounded-none flex items-start gap-3">
                      <div className="w-3 h-3 border-2 border-blue-600 shrink-0 mt-0.5"></div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 font-display uppercase tracking-wider">Limited Risk</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-normal">Generative text, deepfakes, chatbots, audio clones. Transparency regulations.</p>
                      </div>
                    </div>

                    <div className="bg-white border-2 border-slate-200 p-5 rounded-none flex items-start gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full shrink-0 mt-1"></div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900 font-display uppercase tracking-wider">Minimal Risk</h4>
                        <p className="text-xs text-slate-500 mt-1 leading-normal">Games, filters, routing agents. No mandatory EU regulations apply.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Setup Card & Local History */}
                <div className="xl:col-span-5 space-y-6">
                  <div className="bg-white border-2 border-slate-200 p-6 sm:p-8 rounded-none shadow-xs">
                    <div className="flex items-center gap-2.5 mb-6">
                      <FileCheck2 className="w-5 h-5 text-blue-600" />
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest font-display">
                        Configure System Scope
                      </h3>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label htmlFor="sys-name" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-display">
                          AI System Name
                        </label>
                        <input
                          id="sys-name"
                          type="text"
                          placeholder="e.g., HR Candidate CV Scorer"
                          value={systemName}
                          onChange={(e) => setSystemName(e.target.value)}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 focus:border-blue-600 focus:ring-0 outline-hidden transition-all text-sm placeholder:text-slate-400 bg-white rounded-none font-mono"
                        />
                      </div>

                      <div>
                        <label htmlFor="sys-desc" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-display">
                          Operational Scope / Purpose
                        </label>
                        <textarea
                          id="sys-desc"
                          rows={3}
                          placeholder="Describe the application field, expected end users, and inputs processed..."
                          value={systemDescription}
                          onChange={(e) => setSystemDescription(e.target.value)}
                          className="w-full px-4 py-2.5 border-2 border-slate-200 focus:border-blue-600 focus:ring-0 outline-hidden transition-all text-sm placeholder:text-slate-400 bg-white rounded-none font-sans resize-none"
                        />
                      </div>

                      <button
                        onClick={() => setCurrentStep(1)}
                        className="w-full mt-2 bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-[0.2em] py-4 rounded-none transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Begin Assessment</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* History Vault Pane */}
                  {savedAssessments.length > 0 && (
                    <div className="bg-white border-2 border-slate-200 p-6 rounded-none">
                      <div className="flex items-center gap-2 mb-4">
                        <History className="w-4.5 h-4.5 text-slate-500" />
                        <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-wider font-display">
                          Local Vault ({savedAssessments.length})
                        </h4>
                      </div>

                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {savedAssessments.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleViewHistoryItem(item)}
                            className="border border-slate-200 hover:border-blue-600 p-3 bg-slate-50 hover:bg-white cursor-pointer transition-all flex items-center justify-between group rounded-none"
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <div className="font-bold text-xs text-slate-900 truncate">
                                {item.systemName}
                              </div>
                              <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                                {item.date}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-[9px] font-bold font-mono uppercase px-2 py-0.5 rounded-none border ${getRiskBadgeColor(item.result.overallCategory)}`}>
                                {item.result.overallCategory}
                              </span>
                              <button
                                onClick={(e) => deleteSavedAssessment(item.id, e)}
                                className="text-slate-400 hover:text-red-500 p-1 transition-colors rounded-none opacity-0 group-hover:opacity-100"
                                title="Delete record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* STEPS 1-10: Live Question Wizard */}
            {currentStep >= 1 && currentStep <= 10 && activeQuestion && (
              <motion.div
                key={`question-${currentStep}`}
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.25 }}
                className="max-w-3xl w-full mx-auto"
              >
                {/* Section tag / Subsection Banner */}
                <div className="inline-block px-2.5 py-1 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest mb-6 font-mono">
                  Section: {activeQuestion.subCategory}
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-bold font-mono uppercase bg-blue-100 text-blue-800 px-2 py-0.5">
                    Indicator {currentStep} of 10
                  </span>
                  <span className="text-[10px] font-bold font-mono bg-slate-200 text-slate-700 px-2 py-0.5">
                    {activeQuestion.articleReference}
                  </span>
                </div>

                {/* Display Heading Question */}
                <h2 className="text-3xl sm:text-4xl font-light text-slate-800 leading-tight mb-8 font-display">
                  {activeQuestion.question}
                </h2>

                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-2xl mb-8">
                  {activeQuestion.description}
                </p>

                {/* Interactive Options - Perfectly square sharp cards with a clean active visual */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Option: YES */}
                  <button
                    onClick={() => handleAnswerSelect(activeQuestion.id, true)}
                    className={`flex items-center justify-between p-6 sm:p-8 border-2 bg-white transition-all group rounded-none text-left w-full cursor-pointer ${
                      answers[activeQuestion.id] === true
                        ? 'border-blue-600 bg-blue-50/20'
                        : 'border-slate-200 hover:border-blue-600'
                    }`}
                  >
                    <div>
                      <span className="text-base font-bold uppercase tracking-wider font-display block text-slate-900">
                        Yes, applicable
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                        {activeQuestion.category === 'unacceptable' 
                          ? '⚠️ Activates Prohibited Clause' 
                          : activeQuestion.category === 'high'
                            ? '🔸 Activates High Risk Clause'
                            : '🔹 Activates Limited Risk Clause'
                        }
                      </span>
                    </div>

                    <div className="w-6 h-6 border border-slate-300 group-hover:bg-blue-600 group-hover:border-blue-600 flex items-center justify-center transition-all">
                      {answers[activeQuestion.id] === true && <div className="w-1.5 h-1.5 bg-white"></div>}
                    </div>
                  </button>

                  {/* Option: NO */}
                  <button
                    onClick={() => handleAnswerSelect(activeQuestion.id, false)}
                    className={`flex items-center justify-between p-6 sm:p-8 border-2 bg-white transition-all group rounded-none text-left w-full cursor-pointer ${
                      answers[activeQuestion.id] === false
                        ? 'border-blue-600 bg-blue-50/20'
                        : 'border-slate-200 hover:border-blue-600'
                    }`}
                  >
                    <div>
                      <span className="text-base font-bold uppercase tracking-wider font-display block text-slate-400 group-hover:text-slate-900 transition-colors">
                        No / Not applicable
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                        Does not apply to our system scope
                      </span>
                    </div>

                    <div className="w-6 h-6 border border-slate-300 group-hover:bg-blue-600 group-hover:border-blue-600 flex items-center justify-center transition-all">
                      {answers[activeQuestion.id] === false && <div className="w-1.5 h-1.5 bg-white"></div>}
                    </div>
                  </button>
                </div>

                {/* Collapsible Guidance Drawer */}
                <div className="mt-8 border-t border-slate-200 pt-5">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => setExpandedLearnMore(!expandedLearnMore)}
                      className="inline-flex items-center space-x-1 text-xs font-bold uppercase tracking-wider text-blue-600 hover:text-blue-800 transition-all cursor-pointer font-display"
                    >
                      <span>{expandedLearnMore ? "Hide" : "Show"} Act Legal Context & Guidance</span>
                      {expandedLearnMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <AnimatePresence>
                    {expandedLearnMore && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 bg-white border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed font-sans rounded-none max-h-36 overflow-y-auto">
                          <p className="font-bold text-slate-800 uppercase tracking-wider text-[10px] mb-1 font-display">
                            Clause details ({activeQuestion.articleReference}):
                          </p>
                          {activeQuestion.learnMore}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Wizard Footer Navigation Controls */}
                <div className="mt-12 flex items-center gap-12 border-t border-slate-200 pt-10">
                  <button
                    onClick={handlePrevStep}
                    className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-all flex items-center gap-1.5 rounded-none cursor-pointer"
                  >
                    ← Back
                  </button>

                  <button
                    onClick={handleNextStep}
                    disabled={answers[activeQuestion.id] === undefined}
                    className={`bg-slate-900 text-white px-10 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-colors rounded-none ${
                      answers[activeQuestion.id] === undefined
                        ? 'opacity-30 cursor-not-allowed'
                        : 'hover:bg-blue-600 cursor-pointer'
                    }`}
                  >
                    <span>{currentStep === 10 ? "Calculate Verdict →" : "Next Question →"}</span>
                  </button>

                  <div className="ml-auto flex gap-3 items-center">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-display">
                      Act Guide
                    </span>
                    <div 
                      onClick={() => setExpandedLearnMore(!expandedLearnMore)}
                      className="w-10 h-10 border border-slate-200 hover:border-blue-600 hover:text-blue-600 flex items-center justify-center cursor-help transition-colors rounded-none"
                    >
                      <span className="text-sm font-serif italic">i</span>
                    </div>
                  </div>
                </div>

              </motion.div>
            )}

            {/* STEP 11: Final Compliance Results Dashboard */}
            {currentStep === 11 && (
              <motion.div
                key="results-panel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-5xl w-full mx-auto space-y-10"
              >
                {/* Back to Home Button */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                  <button
                    onClick={handleReset}
                    className="text-xs font-bold uppercase tracking-widest text-blue-600 hover:text-blue-800 transition-all flex items-center gap-1.5 font-display cursor-pointer"
                  >
                    ← Start New Assessment
                  </button>

                  <div className="text-[11px] font-mono text-slate-500 bg-white border border-slate-200 px-3 py-1">
                    {viewingSavedId ? `Viewing Record: #${viewingSavedId}` : "Assessment Stored Locally"}
                  </div>
                </div>

                {/* Dashboard Layout Header Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Left diagnostic dashboard widget */}
                  <div className="lg:col-span-5 bg-white border-2 border-slate-200 p-8 rounded-none flex flex-col justify-between min-h-[380px]">
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-[10px] font-bold font-mono tracking-widest text-slate-400 uppercase">
                        <Scale className="w-4 h-4 text-blue-600" />
                        <span>Regulatory Verdict</span>
                      </div>

                      <div className="space-y-1">
                        <span className={`inline-block px-2.5 py-0.5 text-[9px] font-mono uppercase border font-bold ${getRiskBadgeColor(liveResult.overallCategory)}`}>
                          {liveResult.overallCategory} Risk Tier
                        </span>
                        <h3 className="text-3xl sm:text-4xl font-light text-slate-800 font-display uppercase tracking-tight leading-none">
                          System is <span className="font-semibold block text-slate-900 mt-1">{liveResult.overallCategory}</span>
                        </h3>
                      </div>

                      <div className="h-2 w-full bg-slate-100 rounded-none overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${
                            liveResult.overallCategory === 'unacceptable' ? 'bg-red-500' :
                            liveResult.overallCategory === 'high' ? 'bg-amber-500' :
                            liveResult.overallCategory === 'limited' ? 'bg-blue-600' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${liveResult.regulatoryBurdenScore}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-xs font-mono text-slate-500 border-t border-slate-100 pt-3">
                        <span>Legal Burden Index:</span>
                        <span className="font-bold text-slate-900">{liveResult.regulatoryBurdenScore}%</span>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
                      <button
                        onClick={handleCopyReport}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs uppercase tracking-wider py-3 px-4 border border-slate-300 transition-colors flex items-center justify-center gap-2 rounded-none cursor-pointer"
                      >
                        {copySuccess ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copySuccess ? "Report Copied" : "Copy Markdown Report"}</span>
                      </button>

                      <button
                        onClick={handleDownloadReport}
                        className="w-full bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-[0.15em] py-3.5 px-4 transition-colors flex items-center justify-center gap-2 rounded-none cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Audit Document</span>
                      </button>
                    </div>
                  </div>

                  {/* Right information detailing system settings and triggered clauses */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Meta info block */}
                    <div className="bg-slate-900 p-6 text-white rounded-none space-y-4">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold font-mono text-blue-400 uppercase tracking-widest block">
                          Assessed System Profile
                        </span>
                        <h4 className="text-xl font-bold font-display tracking-tight text-white uppercase">
                          {systemName.trim() || "Unnamed AI System"}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans max-h-24 overflow-y-auto pr-1">
                          {systemDescription.trim() || "No detailed application scope or objective described."}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-800 pt-4 text-xs font-mono">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">
                            Indicators Answered
                          </span>
                          <span className="text-slate-300">10 / 10 compliance items</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">
                            Maximum fine exposures
                          </span>
                          <span className="text-slate-300 font-sans">
                            {liveResult.overallCategory === 'unacceptable' 
                              ? '⚠️ Up to €35M or 7% Turnover' 
                              : liveResult.overallCategory === 'high'
                                ? '🔸 Up to €15M or 3% Turnover'
                                : '🔹 Up to €7.5M or 1.5% Turnover'
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Triggered items block */}
                    <div className="bg-white border-2 border-slate-200 p-6 rounded-none">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4 font-display">
                        Active Risk Classifiers
                      </h4>

                      {liveResult.triggeredQuestions.length === 0 ? (
                        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 p-4 text-emerald-950 rounded-none">
                          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-xs uppercase tracking-wider font-display">Zero Risk Triggers Detected</p>
                            <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                              This system does not match any unacceptable, high-risk, or transparency-regulated categories in the EU AI Act text. Standard non-AI legislation (GDPR, etc.) continues to govern.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                          {liveResult.triggeredQuestions.map((t) => (
                            <div 
                              key={t.questionId}
                              className="bg-slate-50 border border-slate-200 p-4 rounded-none space-y-2 text-xs"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.5 font-bold">
                                  Question #{t.questionId}
                                </span>
                                <span className={`font-mono text-[9px] font-bold uppercase px-2 py-0.5 border rounded-none ${getRiskBadgeColor(t.category)}`}>
                                  {t.category} RISK
                                </span>
                                <span className="text-slate-400 font-mono text-[10px] ml-auto">{t.articleReference}</span>
                              </div>
                              <p className="font-bold text-slate-900 font-display text-sm leading-snug">{t.subCategory}</p>
                              <p className="text-slate-500 leading-normal font-sans">{t.questionText}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                </div>

                {/* Comparative Guides & Obligations Tabs */}
                <div className="bg-white border-2 border-slate-200 rounded-none overflow-hidden">
                  <div className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6">
                    <nav className="flex space-x-6 h-12 items-center text-xs font-bold uppercase tracking-wider font-display">
                      <button
                        onClick={() => setActiveTab('requirements')}
                        className={`h-full border-b-2 px-1 transition-all cursor-pointer ${
                          activeTab === 'requirements'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        Mandatory Obligations ({liveResult.complianceRequirements.length})
                      </button>
                      <button
                        onClick={() => setActiveTab('recommendations')}
                        className={`h-full border-b-2 px-1 transition-all cursor-pointer ${
                          activeTab === 'recommendations'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        Action Plan ({liveResult.recommendations.length})
                      </button>
                      <button
                        onClick={() => setActiveTab('comparison')}
                        className={`h-full border-b-2 px-1 transition-all cursor-pointer ${
                          activeTab === 'comparison'
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        Regulatory Summary Guide
                      </button>
                    </nav>
                  </div>

                  <div className="p-6 sm:p-8">
                    <AnimatePresence mode="wait">
                      
                      {/* Tab 1: Requirements */}
                      {activeTab === 'requirements' && (
                        <motion.div
                          key="requirements-tab"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-4"
                        >
                          <h4 className="text-sm font-bold text-slate-950 uppercase tracking-wider font-display">
                            Mandatory Directives Under AI Act
                          </h4>
                          <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
                            These legal guidelines are required before distributing, launching, or deploying your artificial intelligence workflow in EU jurisdictions.
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {liveResult.complianceRequirements.map((req, idx) => (
                              <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-none flex items-start gap-3">
                                <div className="w-6 h-6 rounded-none bg-blue-100 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0 mt-0.5">
                                  {idx + 1}
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-sans">{req}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Tab 2: Actionable Recommendations */}
                      {activeTab === 'recommendations' && (
                        <motion.div
                          key="recommendations-tab"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-4"
                        >
                          <h4 className="text-sm font-bold text-slate-950 uppercase tracking-wider font-display">
                            Technical Mitigation & Strategic Redesign Action Plan
                          </h4>
                          <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
                            Strategies suggested by legal engineers to audit data integrity, limit systemic biases, implement human-in-the-loop triggers, or qualify for lower risk categories.
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            {liveResult.recommendations.map((rec, idx) => (
                              <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-none flex items-start gap-3">
                                <div className="w-6 h-6 rounded-none bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-xs flex-shrink-0 mt-0.5">
                                  {idx + 1}
                                </div>
                                <p className="text-xs text-slate-600 leading-relaxed font-sans">{rec}</p>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}

                      {/* Tab 3: Comparative Grid */}
                      {activeTab === 'comparison' && (
                        <motion.div
                          key="comparison-tab"
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-6"
                        >
                          <div className="space-y-1">
                            <h4 className="text-sm font-bold text-slate-950 uppercase tracking-wider font-display">
                              EU AI Act Framework Architecture Reference
                            </h4>
                            <p className="text-xs text-slate-500">
                              A complete horizontal comparative summary of the regulatory obligations.
                            </p>
                          </div>

                          <div className="overflow-x-auto border-2 border-slate-200 rounded-none">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-500 tracking-wider">
                                  <th className="p-4">Risk Category</th>
                                  <th className="p-4">Primary Use Cases</th>
                                  <th className="p-4">Regulatory Impact</th>
                                  <th className="p-4 text-center">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 text-slate-600">
                                <tr className="hover:bg-slate-50/50">
                                  <td className="p-4 font-bold text-slate-900 font-display">Unacceptable</td>
                                  <td className="p-4">Cognitive behavioral profiling, untargeted biometric harvesting, workplace emotional surveillance.</td>
                                  <td className="p-4">Complete market prohibition within the European Union.</td>
                                  <td className="p-4 text-center"><span className="px-2 py-0.5 bg-red-100 text-red-800 rounded-none font-bold font-mono text-[10px]">BANNED</span></td>
                                </tr>
                                <tr className="hover:bg-slate-50/50">
                                  <td className="p-4 font-bold text-slate-900 font-display">High Risk</td>
                                  <td className="p-4">Critical digital networks, job screening, student university grading, welfare assessment bots.</td>
                                  <td className="p-4">Strict pre-market conformity reviews, data pipeline audits, human overrule capabilities.</td>
                                  <td className="p-4 text-center"><span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-none font-bold font-mono text-[10px]">REGULATED</span></td>
                                </tr>
                                <tr className="hover:bg-slate-50/50">
                                  <td className="p-4 font-bold text-slate-900 font-display">Limited Risk</td>
                                  <td className="p-4">Chatbots, AI text compilers, synthetic deepfake imagery, audio cloned voices.</td>
                                  <td className="p-4">Mandatory disclosure tags, transparent disclaimer dialogs, machine-readable markings.</td>
                                  <td className="p-4 text-center"><span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-none font-bold font-mono text-[10px]">LABEL REQ</span></td>
                                </tr>
                                <tr className="hover:bg-slate-50/50">
                                  <td className="p-4 font-bold text-slate-900 font-display">Minimal / No</td>
                                  <td className="p-4">Standard spam filtering agents, back-office data sort, in-game AI characters.</td>
                                  <td className="p-4">No mandatory EU provisions. Encourages adherence to voluntary codes of conduct.</td>
                                  <td className="p-4 text-center"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-none font-bold font-mono text-[10px]">EXEMPT</span></td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}

                    </AnimatePresence>
                  </div>
                </div>

                {/* Bottom Wizard Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-6">
                  <button
                    onClick={handleReset}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-[0.2em] py-4 px-8 rounded-none transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Run New Assessment</span>
                  </button>

                  <p className="text-[10px] text-slate-400 font-medium leading-normal max-w-sm text-center sm:text-right">
                    Assessment results are stored privately in your browser's local storage database.
                  </p>
                </div>

              </motion.div>
            )}

          </AnimatePresence>
        </section>

      </div>

      {/* Footer copyright section */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-bold tracking-wider uppercase text-[10px] text-slate-400 font-display">
            EU AI Act Compliance Assessor
          </p>
          <p>© 2026-2027 Regulatory Assessment Service. Built with Google AI Studio.</p>
          <p className="max-w-xl mx-auto leading-relaxed text-slate-400/80">
            Disclaimer: This diagnostic model is optimized based on finalized drafts of the European Union Artificial Intelligence Act. It is designed for self-audit planning purposes and does not constitute official legal advice or certify compliance with regulatory bodies.
          </p>
        </div>
      </footer>

    </div>
  );
}
