import { Question, RiskCategory, AssessmentResult } from './types';

export const COMPLIANCE_QUESTIONS: Question[] = [
  {
    id: 1,
    question: "Does your AI system use subliminal, manipulative, or deceptive techniques to influence human behavior?",
    description: "This includes systems designed to influence or alter a person's behavior without their awareness, leading to physical, psychological, or significant financial harm.",
    category: "unacceptable",
    subCategory: "Cognitive Behavioral Manipulation",
    articleReference: "Article 5(1)(a)",
    learnMore: "The EU AI Act strictly prohibits AI systems that deploy subliminal techniques beyond people's consciousness or purposely deceptive practices with the objective or effect of materially distorting a person's behavior. This prohibition applies if such practices cause or are reasonably likely to cause physical or psychological harm, or significant financial loss."
  },
  {
    id: 2,
    question: "Is your AI system designed to perform social scoring (evaluating or classifying individuals based on social behavior)?",
    description: "This refers to classifying natural persons over a period of time based on their social behavior, trustworthiness, or personal characteristics, leading to detrimental or disproportionate treatment.",
    category: "unacceptable",
    subCategory: "Social Scoring Systems",
    articleReference: "Article 5(1)(c)",
    learnMore: "Social scoring systems evaluate natural persons based on their social behavior or personality traits. If the score leads to detrimental or unfavorable treatment of individuals in contexts unrelated to where the data was gathered, or is disproportionately negative, it is prohibited in the EU for both public and private actors."
  },
  {
    id: 3,
    question: "Does your AI system analyze biometrics to deduce sensitive personal characteristics (race, political opinions, sexual orientation, etc.)?",
    description: "This includes biometric categorization systems that group natural persons based on protected attributes, religious beliefs, trade union membership, or political opinions.",
    category: "unacceptable",
    subCategory: "Biometric Categorization of Sensitive Data",
    articleReference: "Article 5(1)(g)",
    learnMore: "Biometric categorization systems that categorize natural persons individually based on their biometric data to deduce or infer sensitive attributes are prohibited. Prohibited categories include political, religious, philosophical beliefs, trade union membership, race, sexual orientation, or sex life, except for authorized law enforcement forensics."
  },
  {
    id: 4,
    question: "Does your AI system perform emotion recognition within workplaces or educational institutions?",
    description: "This involves using AI to detect, analyze, or infer the emotional states or intentions of employees or students in educational or labor settings.",
    category: "unacceptable",
    subCategory: "Emotion Recognition in Workplace/Education",
    articleReference: "Article 5(1)(f)",
    learnMore: "The EU AI Act bans emotion recognition systems in the workplace and in educational institutions, due to severe risks of surveillance, discrimination, and lack of scientific foundation in these power-asymmetrical environments. Exceptions are allowed only for strictly safety-related purposes (e.g., monitoring pilot fatigue) or medical uses."
  },
  {
    id: 5,
    question: "Is your AI system used as a safety component or management system in critical physical or digital infrastructure?",
    description: "This covers critical systems managing road, rail, or air traffic, water supply, gas, heating, electricity, or major digital infrastructure, where system failure could threaten lives or safety.",
    category: "high",
    subCategory: "Critical Infrastructure Management",
    articleReference: "Annex III (2)",
    learnMore: "AI systems intended to be used as safety components in the management and operation of critical digital infrastructure, road traffic, or the supply of water, gas, heating, or electricity are classified as High Risk. Their failure or malfunction can lead to severe harm to physical health, safety, or large-scale economic collapse."
  },
  {
    id: 6,
    question: "Is your AI system used in education or vocational training, such as determining admissions, grading, or monitoring students?",
    description: "This covers AI used to evaluate learning outcomes, decide university or school admissions, assign students to specific career/educational paths, or monitor student behavior during exams.",
    category: "high",
    subCategory: "Education and Vocational Training",
    articleReference: "Annex III (3)",
    learnMore: "AI systems in education strongly shape career opportunities and fundamental life paths. Systems used to determine access to institutions, grade exams, detect cheating (proctoring), or evaluate student behavior are classified as High Risk, requiring strict safeguards to prevent systemic bias."
  },
  {
    id: 7,
    question: "Is your AI system used for recruitment, candidate filtering, work allocation, or employee performance evaluation?",
    description: "This includes AI systems used to post targeted job ads, screen resumes, analyze interviews, allocate tasks, or monitor and evaluate workers in any labor setting.",
    category: "high",
    subCategory: "Employment, HR, and Worker Management",
    articleReference: "Annex III (4)",
    learnMore: "AI systems used in employment, recruitment, and career advancement can perpetuate historical prejudices and severely impact livelihoods. Examples include resume parsing, facial analysis during interviews, task allocation algorithms, and performance monitoring. These are designated as High Risk."
  },
  {
    id: 8,
    question: "Is your AI system used to determine eligibility for essential services, credit scoring, social benefits, or emergency response?",
    description: "This includes creditworthiness assessments, pricing health or life insurance, evaluating social welfare eligibility, or dispatching emergency services (fire, police, medical ambulance).",
    category: "high",
    subCategory: "Essential Private & Public Services",
    articleReference: "Annex III (5)",
    learnMore: "AI-driven decisions regarding credit scoring, insurance pricing, and eligibility for social welfare or public assistance have immediate, severe impacts on standard of living. Similarly, emergency dispatch systems are safety-critical. These applications are classified as High Risk."
  },
  {
    id: 9,
    question: "Is your AI system used by authorities in law enforcement, border control, administration of justice, or democratic elections?",
    description: "This covers polygraphs, offender risk profiling, travel document validation, court case outcome analytics, or AI targeting voters to influence election outcomes.",
    category: "high",
    subCategory: "Law Enforcement, Migration, and Civil Processes",
    articleReference: "Annex III (6, 7, 8)",
    learnMore: "AI deployed in sensitive public spheres—such as policing, border control, asylum claims, judicial decision-making, or electoral influence—presents significant threats to civil liberties, human rights, and democratic integrity, qualifying them as High Risk."
  },
  {
    id: 10,
    question: "Does your AI system generate synthetic content (text, images, deepfakes, audio/video) or interact directly as a chatbot?",
    description: "This includes conversational chatbots, synthetic voice generators, deepfakes, text content generation, or general emotion recognition outside prohibited contexts.",
    category: "limited",
    subCategory: "Generative AI and Transparency Obligations",
    articleReference: "Article 52",
    learnMore: "AI systems that directly interact with people or generate synthetic media (generative AI) are categorized as Limited Risk. They do not face heavy conformity reviews, but are subject to strict transparency rules: users must know they are interacting with AI, and synthetic text, images, or audio must be clearly watermarked or labeled."
  }
];

export const getRiskBadgeColor = (category: RiskCategory): string => {
  switch (category) {
    case 'unacceptable':
      return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
    case 'high':
      return 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100';
    case 'limited':
      return 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100';
    case 'minimal':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100';
    default:
      return 'bg-gray-50 text-gray-700 border-gray-200';
  }
};

export const getRiskBorderColor = (category: RiskCategory): string => {
  switch (category) {
    case 'unacceptable': return 'border-red-500';
    case 'high': return 'border-amber-500';
    case 'limited': return 'border-blue-500';
    case 'minimal': return 'border-emerald-500';
    default: return 'border-gray-200';
  }
};

export const getRiskTextColor = (category: RiskCategory): string => {
  switch (category) {
    case 'unacceptable': return 'text-red-600';
    case 'high': return 'text-amber-600';
    case 'limited': return 'text-blue-600';
    case 'minimal': return 'text-emerald-600';
    default: return 'text-gray-600';
  }
};

export const evaluateAssessment = (answers: Record<number, boolean>): AssessmentResult => {
  const triggeredQuestions = COMPLIANCE_QUESTIONS.filter(q => answers[q.id] === true).map(q => ({
    questionId: q.id,
    questionText: q.question,
    category: q.category,
    subCategory: q.subCategory,
    articleReference: q.articleReference
  }));

  // Determine overall risk category: highest tier triggered
  // Tier rank: unacceptable > high > limited > minimal
  let overallCategory: RiskCategory = 'minimal';

  const hasUnacceptable = triggeredQuestions.some(q => q.category === 'unacceptable');
  const hasHigh = triggeredQuestions.some(q => q.category === 'high');
  const hasLimited = triggeredQuestions.some(q => q.category === 'limited');

  if (hasUnacceptable) {
    overallCategory = 'unacceptable';
  } else if (hasHigh) {
    overallCategory = 'high';
  } else if (hasLimited) {
    overallCategory = 'limited';
  }

  // Calculate regulatory burden score:
  // Unacceptable is 100% burden / forbidden
  // High is 80% default + 5% per extra high trigger (max 100%)
  // Limited is 40% default + 10% per limited trigger
  // Minimal is 10%
  let regulatoryBurdenScore = 10;
  if (overallCategory === 'unacceptable') {
    regulatoryBurdenScore = 100;
  } else if (overallCategory === 'high') {
    const highCount = triggeredQuestions.filter(q => q.category === 'high').length;
    regulatoryBurdenScore = Math.min(100, 75 + (highCount * 5));
  } else if (overallCategory === 'limited') {
    const limitedCount = triggeredQuestions.filter(q => q.category === 'limited').length;
    regulatoryBurdenScore = Math.min(60, 30 + (limitedCount * 10));
  }

  // Set compliance requirements and recommendations
  let complianceRequirements: string[] = [];
  let recommendations: string[] = [];

  if (overallCategory === 'unacceptable') {
    complianceRequirements = [
      "Strict Market Prohibition: Systems deploying subliminal, manipulative, social scoring, or unauthorized emotion recognition/biometric categories are strictly prohibited in the EU (Article 5).",
      "Immediate Compliance Fines: Deploying or placing these systems on the market carries administrative fines of up to €35,000,000 or 7% of global annual turnover (whichever is higher)."
    ];
    recommendations = [
      "Halt Deployment: Discontinue the deployment or development of prohibited features immediately to avoid severe enforcement actions.",
      "Re-engineer Core Purpose: Redesign the system to eliminate subconscious behavior manipulation, untargeted biometric harvesting, or workplace emotion tracking.",
      "Conduct Fundamental Rights Safeguard Audit: Work with legal counsel to confirm that all unauthorized practices are fully excised from the AI architecture."
    ];
  } else if (overallCategory === 'high') {
    complianceRequirements = [
      "Iterative Risk Management: Establish and run a continuous risk management system throughout the entire AI lifecycle (Article 9).",
      "Rigorous Data Governance: Training, validation, and testing datasets must undergo strict quality controls for bias, representation, and metadata gaps (Article 10).",
      "Exhaustive Technical Documentation: Draw up detailed technical specs before market launch to prove compliance to regulators (Article 11).",
      "Automatic Event Logging: Maintain system logs continuously to trace operations, safety events, and operational parameters (Article 12).",
      "Clear Transparency Guidelines: Supply detailed instructions to operators, listing precision scores, expected lifespan, and system boundaries (Article 13).",
      "Effective Human Oversight: Ensure real-time human supervision capabilities, including 'kill-switches' and instant overrides (Article 14).",
      "Robustness & Cybersecurity: Ensure high levels of resilience against attacks, feedback loops, and errors (Article 15).",
      "EU Registration: Formally register the system in the official EU database for High-Risk AI systems."
    ];
    recommendations = [
      "Perform a Conformity Assessment: Conduct a thorough internal review (or third-party assessment if applicable) against Annex III specifications.",
      "Audit Data Pipeline Integrity: Set up automated data validation checks to monitor and correct bias or profiling anomalies.",
      "Designate a Compliance Officer: Appoint a certified controller to oversee human-in-the-loop overrides and incident reporting.",
      "Establish an Incident Log: Build a failsafe reporting system to capture any anomalies or performance drops immediately."
    ];
  } else if (overallCategory === 'limited') {
    complianceRequirements = [
      "Direct AI Disclosure: Users must be notified clearly and in a timely manner that they are interacting with an AI system, unless it is completely obvious from the context (Article 52(1)).",
      "Generative AI Content Watermarking: Outputs like images, audio, or video must be marked in a machine-readable format as artificially generated or manipulated (Article 52(3)).",
      "Synthetic Media/Deepfake Warnings: Any deepfakes or synthetic text mimicking real opinions or events must be prominently labeled as artificially generated."
    ];
    recommendations = [
      "Add Chatbot Banners: Incorporate explicit notification labels (e.g., 'Powered by AI') on all conversational or chat interfaces.",
      "Embed Machine-Readable Metadata: Configure your synthetic asset pipelines to inject cryptographically secure metadata tags identifying the media as AI-generated.",
      "Define Content Labeling Policies: Ensure that any synthetic text generated for public distribution is accompanied by a transparent disclaimer."
    ];
  } else {
    complianceRequirements = [
      "Unregulated Status: No mandatory legal obligations are imposed on minimal-risk AI systems by the EU AI Act.",
      "General Law Compliance: Standard data protection (GDPR), product safety, and cybersecurity guidelines still apply."
    ];
    recommendations = [
      "Establish Voluntary Codes of Conduct: Draft simple internal safety protocols aligning with high-risk guidelines (transparency, documentation) as a competitive advantage.",
      "Maintain Regular Use Audits: Periodically reassess the system to ensure that new feature rollouts do not inadvertently elevate it to high-risk classification.",
      "Document Scope Limitations: Keep a clear record of why this system is considered minimal risk to quickly satisfy general auditor checks."
    ];
  }

  return {
    overallCategory,
    triggeredQuestions,
    regulatoryBurdenScore,
    complianceRequirements,
    recommendations
  };
};
