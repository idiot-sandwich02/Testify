export type TestType = 'DV' | 'NFT' | 'Regression';
export type Framework = 'Smoke' | 'MAT' | 'AT';

export interface TestStep {
  step_number: number;
  action: string;
  expected_result: string;
}

export interface TestCase {
  id?: number;
  title: string;
  requirement_text: string;
  test_type: TestType;
  framework: Framework;
  preconditions: string;
  steps: TestStep[];
  created_at?: string;
  updated_at?: string;
}
