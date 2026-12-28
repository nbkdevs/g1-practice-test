export type Section = 'signs' | 'rules';
export interface Question {
  id: string;
  section: Section;
  topic: string;
  sign: string | null;
  prompt: string;
  choices: string[];
  answer: number;
  explanation: string;
}
export interface SectionScore { correct: number; total: number; percent: number | null; needed: number; atPassMark: boolean | null; }
export interface TopicScore { topic: string; section: Section; correct: number; total: number; missed: number; }
export interface Result {
  correct: number; total: number; percent: number; passMark: number; needed: number; passed: boolean;
  sections: { signs: SectionScore; rules: SectionScore };
  weakTopics: TopicScore[];
  misses: { index: number; id: string; chosen: number | null }[];
}
export interface BuildOptions { mode?: 'full' | 'signs' | 'rules'; count?: number; seed?: number; }
export declare const QUESTIONS: Question[];
export declare const PASS_MARK: number;
export declare const SIGNS: Record<string, { name: string; group: string; svg: string }>;
export declare function buildSet(options?: BuildOptions): Question[];
export declare function scoreSet(set: Question[], answers: (number | null)[], passMark?: number): Result;
export declare function scoreAnswers(set: Question[], answers: (number | null)[] | Record<string, number>, passMark?: number): Result;
export declare function shuffleChoices(q: Question, rand: () => number): Question;
export declare function topics(section?: Section): string[];
export declare function rng(seed: number): () => number;
export declare function signSvg(id: string, size?: number): string;
export declare function getQuestion(id: string): Question | null;
export declare function listQuestions(filter?: { section?: Section; topic?: string }): Question[];
export declare function formatResult(result: Result): string;
