export type Difficulty = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type Verdict = 'pending' | 'accepted' | 'wrong_answer' | 'time_limit_exceeded' | 'compilation_error' | 'runtime_error';
export type Language = 'cpp' | 'python';
export type Role = 'user' | 'admin';

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  email: string;
  problems_solved: number;
  highest_difficulty: Difficulty | null;
  created_at: string;
  updated_at: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  statement: string;
  input_format: string;
  output_format: string;
  sample_input: string;
  sample_output: string;
  time_limit: number;
  memory_limit: number;
  test_cases: TestCase[];
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface TestCase {
  input: string;
  output: string;
}

export interface Contest {
  id: string;
  name: string;
  description: string | null;
  start_time: string;
  end_time: string;
  problem_ids: string[];
  is_public: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Submission {
  id: string;
  user_id: string;
  problem_id: string;
  contest_id: string | null;
  language: Language;
  code: string;
  verdict: Verdict;
  execution_time: number | null;
  memory_used: number | null;
  submitted_at: string;
}

export interface ContestParticipant {
  id: string;
  user_id: string;
  contest_id: string;
  joined_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: Role;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  user_id: string;
  problems_solved: number;
  highest_difficulty: Difficulty | null;
}

export interface ContestLeaderboardEntry {
  rank: number;
  username: string;
  user_id: string;
  problems_solved: number;
  penalty_time: number;
}
