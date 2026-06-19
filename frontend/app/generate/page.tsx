'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import GeneratedScenariosPanel from '@/components/GeneratedScenariosPanel';
import Modal from '@/components/Modal';
import ParameterSelector from '@/components/ParameterSelector';
import ProtectedPage from '@/components/ProtectedPage';
import api from '@/lib/api';
import { Framework, TestCase, TestType } from '@/types/testCase';

export default function GeneratePage() {
  const [title, setTitle] = useState('');
  const [requirementText, setRequirementText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [scenarioCount, setScenarioCount] = useState(3);
  const [testType, setTestType] = useState<TestType>('NFT');
  const [framework, setFramework] = useState<Framework>('MAT');
  const [generated, setGenerated] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState<{ title: string; message: string; type: 'success' | 'error' | 'info' } | null>(null);

  async function generate() {
    setLoading(true);
    setModal(null);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('requirement_text', requirementText);
      formData.append('test_type', testType);
      formData.append('framework', framework);
      formData.append('scenario_count', String(scenarioCount));
      files.forEach((uploadedFile) => formData.append('files', uploadedFile));

      const response = await api.post('/generator/generate/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const generatedItems = Array.isArray(response.data.test_cases) ? response.data.test_cases : [response.data];
      const normalized: TestCase[] = generatedItems.map((item: any, index: number) => ({
        title: item.title || `Scenario ${index + 1}`,
        requirement_text: item.requirement_text || requirementText,
        test_type: item.test_type || testType,
        framework: item.framework || framework,
        preconditions: item.preconditions || '',
        steps: Array.isArray(item.steps) ? item.steps : [],
      }));

      setGenerated(normalized);
      if (response.data.source === 'fallback-generator') {
        setModal({
          title: 'Generated with local fallback',
          message: 'Scenarios were generated without an OpenAI API key. Add your API key in backend/.env for stronger AI output.',
          type: 'info',
        });
      }
    } catch (err: any) {
      setModal({ title: 'Generation failed', message: err?.response?.data?.detail || 'Generation failed. Check the entered text or uploaded files.', type: 'error' });
    } finally {
      setLoading(false);
    }
  }

  async function saveAll() {
    if (generated.length === 0) return;
    setSaving(true);
    setModal(null);
    try {
      await Promise.all(generated.map((item) => api.post('/testcases/', item)));
      const savedCount = generated.length;
      setGenerated([]);
      setModal({
        title: 'Scenarios saved successfully',
        message: `${savedCount} generated scenario${savedCount === 1 ? '' : 's'} were saved in the library. The generation result was cleared.`,
        type: 'success',
      });
    } catch (err: any) {
      setModal({ title: 'Saving failed', message: err?.response?.data?.detail || 'Could not save the generated scenarios.', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <ProtectedPage>
      <h1 className="text-3xl font-bold">Generate test cases</h1>
      <p className="app-muted mt-1">Enter acceptance criteria, choose how many scenarios you need, generate, edit, and save.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.2fr]">
        <section className="app-card space-y-5 rounded-xl p-6">
          <label className="block">
            <span className="app-label">Feature / module title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="app-input" placeholder="Example: Login validation" />
          </label>

          <label className="block">
            <span className="app-label">Acceptance criteria / requirement text</span>
            <textarea
              value={requirementText}
              onChange={(e) => setRequirementText(e.target.value)}
              className="app-input min-h-48"
              placeholder="Paste acceptance criteria, user story, or requirement text here..."
            />
          </label>

          <FileUpload onFilesChange={setFiles} />

          <label className="block">
            <span className="app-label">Number of scenarios to generate</span>
            <input
              type="number"
              min={1}
              max={20}
              value={scenarioCount}
              onChange={(e) => setScenarioCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
              className="app-input"
            />
            <span className="app-muted mt-2 block text-xs">Use this to control the amount of scenario dropdowns generated from the acceptance criteria.</span>
          </label>

          <ParameterSelector testType={testType} framework={framework} onTestTypeChange={setTestType} onFrameworkChange={setFramework} />

          <button onClick={generate} disabled={loading} className="app-button w-full" type="button">
            {loading ? 'Generating...' : 'Generate scenarios'}
          </button>
        </section>

        <section>
          <GeneratedScenariosPanel items={generated} onChange={setGenerated} onSaveAll={saveAll} saving={saving} />
        </section>
      </div>

      <Modal open={Boolean(modal)} title={modal?.title || ''} message={modal?.message} type={modal?.type || 'info'} onClose={() => setModal(null)} />
    </ProtectedPage>
  );
}
