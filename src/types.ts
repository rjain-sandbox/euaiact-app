export type RiskCategory = 'unacceptable' | 'high' | 'limited' | 'minimal';

export interface Question {
  id: number;
  question: string;
  description: string;
  category: RiskCategory;
  subCategory: string;
  articleReference: string;
  learnMore: string;
}

export interface AssessmentResult {
  overallCategory: RiskCategory;
  triggeredQuestions: {
    questionId: number;
    questionText: string;
    category: RiskCategory;
    subCategory: string;
    articleReference: string;
  }[];
  regulatoryBurdenScore: number; // 0 to 100
  complianceRequirements: string[];
  recommendations: string[];
}

export interface SavedAssessment {
  id: string;
  systemName: string;
  systemDescription: string;
  date: string;
  answers: Record<number, boolean>;
  result: AssessmentResult;
}
