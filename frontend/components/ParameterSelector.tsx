import { Framework, TestType } from '@/types/testCase';

interface Props {
  testType: TestType;
  framework: Framework;
  onTestTypeChange: (value: TestType) => void;
  onFrameworkChange: (value: Framework) => void;
}

export default function ParameterSelector({ testType, framework, onTestTypeChange, onFrameworkChange }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="block">
        <span className="app-label">Test type</span>
        <select value={testType} onChange={(event) => onTestTypeChange(event.target.value as TestType)} className="app-input">
          <option value="DV">DV - Defect Validation</option>
          <option value="NFT">NFT - New Feature Testing</option>
          <option value="Regression">Regression</option>
        </select>
      </label>

      <label className="block">
        <span className="app-label">Framework</span>
        <select value={framework} onChange={(event) => onFrameworkChange(event.target.value as Framework)} className="app-input">
          <option value="Smoke">Smoke</option>
          <option value="MAT">MAT</option>
          <option value="AT">AT</option>
        </select>
      </label>
    </div>
  );
}
