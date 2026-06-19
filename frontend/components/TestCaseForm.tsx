'use client';

import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { TestCase } from '@/types/testCase';

interface Props {
  testCase: TestCase;
  onChange: (testCase: TestCase) => void;
  onSave: () => void;
  saving?: boolean;
  onBack?: () => void;
  saveLabel?: string;
}

export default function TestCaseForm({ testCase, onChange, onSave, saving, onBack, saveLabel = 'Save' }: Props) {
  function normalizeSteps(steps: TestCase['steps']) {
    return steps.map((step, index) => ({ ...step, step_number: index + 1 }));
  }

  function updateStep(index: number, field: 'action' | 'expected_result', value: string) {
    const steps = [...testCase.steps];
    steps[index] = { ...steps[index], [field]: value };
    onChange({ ...testCase, steps: normalizeSteps(steps) });
  }

  function addStep() {
    onChange({
      ...testCase,
      steps: normalizeSteps([...testCase.steps, { step_number: testCase.steps.length + 1, action: '', expected_result: '' }]),
    });
  }

  function removeStep(index: number) {
    const steps = testCase.steps.filter((_, currentIndex) => currentIndex !== index);
    onChange({ ...testCase, steps: normalizeSteps(steps) });
  }

  function moveStep(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= testCase.steps.length) return;
    const steps = [...testCase.steps];
    const current = steps[index];
    steps[index] = steps[targetIndex];
    steps[targetIndex] = current;
    onChange({ ...testCase, steps: normalizeSteps(steps) });
  }

  return (
    <div className="app-card space-y-5 rounded-xl p-6">
      {onBack && (
        <button onClick={onBack} className="inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-white" type="button">
          <ArrowLeft size={18} /> Back
        </button>
      )}

      <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr_0.7fr]">
        <label className="block">
          <span className="app-label">Title</span>
          <input value={testCase.title} onChange={(event) => onChange({ ...testCase, title: event.target.value })} className="app-input" />
        </label>

        <label className="block">
          <span className="app-label">Type</span>
          <select value={testCase.test_type} onChange={(event) => onChange({ ...testCase, test_type: event.target.value as TestCase['test_type'] })} className="app-input">
            <option value="DV">DV</option>
            <option value="NFT">NFT</option>
            <option value="Regression">Regression</option>
          </select>
        </label>

        <label className="block">
          <span className="app-label">Framework</span>
          <select value={testCase.framework} onChange={(event) => onChange({ ...testCase, framework: event.target.value as TestCase['framework'] })} className="app-input">
            <option value="Smoke">Smoke</option>
            <option value="MAT">MAT</option>
            <option value="AT">AT</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="app-label">Preconditions</span>
        <textarea value={testCase.preconditions} onChange={(event) => onChange({ ...testCase, preconditions: event.target.value })} className="app-input min-h-24" />
      </label>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="font-semibold">Steps and expected results</h3>
          <button onClick={addStep} className="app-button-secondary inline-flex items-center gap-2 px-3 py-2 text-sm" type="button">
            <Plus size={16} /> Add step
          </button>
        </div>

        <div className="space-y-4">
          {testCase.steps.map((step, index) => (
            <div key={`${index}-${step.step_number}`} className="app-card-soft rounded-lg p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium">Step {index + 1}</span>
                <div className="flex gap-2">
                  <button onClick={() => moveStep(index, -1)} disabled={index === 0} className="app-button-secondary px-2 py-1 text-xs disabled:opacity-40" type="button" title="Move step up">
                    <ArrowUp size={15} />
                  </button>
                  <button onClick={() => moveStep(index, 1)} disabled={index === testCase.steps.length - 1} className="app-button-secondary px-2 py-1 text-xs disabled:opacity-40" type="button" title="Move step down">
                    <ArrowDown size={15} />
                  </button>
                  <button onClick={() => removeStep(index)} className="app-button-danger px-2 py-1 text-xs" type="button" title="Remove step">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 lg:grid-cols-2">
                <label className="block">
                  <span className="app-label">Step action</span>
                  <textarea value={step.action} onChange={(event) => updateStep(index, 'action', event.target.value)} className="app-input min-h-28" />
                </label>
                <label className="block">
                  <span className="app-label">Expected result</span>
                  <textarea value={step.expected_result} onChange={(event) => updateStep(index, 'expected_result', event.target.value)} className="app-input min-h-28" />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={onSave} disabled={saving} className="app-button" type="button">
        {saving ? 'Saving...' : saveLabel}
      </button>
    </div>
  );
}
