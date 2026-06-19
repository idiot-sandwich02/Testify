'use client';

import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import ProtectedPage from '@/components/ProtectedPage';
import TestCaseCard from '@/components/TestCaseCard';
import api from '@/lib/api';
import { Framework, TestCase, TestType } from '@/types/testCase';

export default function LibraryPage() {
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [search, setSearch] = useState('');
  const [testType, setTestType] = useState<TestType | ''>('');
  const [framework, setFramework] = useState<Framework | ''>('');
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [modal, setModal] = useState<{ title: string; message: string; type: 'success' | 'error' | 'info' } | null>(null);

  async function load() {
    const params: Record<string, string> = {};
    if (search) params.search = search;
    if (testType) params.test_type = testType;
    if (framework) params.framework = framework;
    const response = await api.get('/testcases/', { params });
    setTestCases(response.data);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    try {
      await api.delete(`/testcases/${pendingDeleteId}/`);
      setTestCases((items) => items.filter((item) => item.id !== pendingDeleteId));
      setPendingDeleteId(null);
      setModal({ title: 'Deleted successfully', message: 'The selected test case was removed from the library.', type: 'success' });
    } catch {
      setPendingDeleteId(null);
      setModal({ title: 'Delete failed', message: 'Could not delete the selected test case.', type: 'error' });
    }
  }

  return (
    <ProtectedPage>
      <h1 className="text-3xl font-bold">Saved test cases</h1>
      <p className="app-muted mt-1">View, filter, edit, delete, and export saved test cases.</p>

      <div className="app-card mt-6 grid gap-3 rounded-xl p-4 md:grid-cols-[1fr_180px_160px_auto]">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title" className="app-input" />
        <select value={testType} onChange={(e) => setTestType(e.target.value as TestType | '')} className="app-input">
          <option value="">All types</option>
          <option value="DV">DV</option>
          <option value="NFT">NFT</option>
          <option value="Regression">Regression</option>
        </select>
        <select value={framework} onChange={(e) => setFramework(e.target.value as Framework | '')} className="app-input">
          <option value="">All frameworks</option>
          <option value="Smoke">Smoke</option>
          <option value="MAT">MAT</option>
          <option value="AT">AT</option>
        </select>
        <button onClick={load} className="app-button" type="button">Apply</button>
      </div>

      <div className="mt-6 space-y-4">
        {testCases.map((item) => (
          <TestCaseCard key={item.id} testCase={item} onDelete={setPendingDeleteId} />
        ))}
        {testCases.length === 0 && <div className="app-card rounded-xl p-8 text-center app-muted">No saved test cases yet.</div>}
      </div>

      <Modal
        open={pendingDeleteId !== null}
        title="Delete test case?"
        message="This action will remove the selected test case from the library."
        type="confirm"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        onClose={() => setPendingDeleteId(null)}
      />
      <Modal open={Boolean(modal)} title={modal?.title || ''} message={modal?.message} type={modal?.type || 'info'} onClose={() => setModal(null)} />
    </ProtectedPage>
  );
}
