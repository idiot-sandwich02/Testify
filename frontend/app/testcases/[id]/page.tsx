'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import ExportButtons from '@/components/ExportButtons';
import Modal from '@/components/Modal';
import ProtectedPage from '@/components/ProtectedPage';
import TestCaseForm from '@/components/TestCaseForm';
import api from '@/lib/api';
import { TestCase } from '@/types/testCase';

export default function TestCaseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [testCase, setTestCase] = useState<TestCase | null>(null);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [modal, setModal] = useState<{ title: string; message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    api.get(`/testcases/${params.id}/`).then((response) => setTestCase(response.data));
  }, [params.id]);

  async function save() {
    if (!testCase) return;
    setSaving(true);
    try {
      const response = await api.put(`/testcases/${params.id}/`, testCase);
      setTestCase(response.data);
      setModal({ title: 'Changes saved successfully', message: 'The edited test case was updated in the library.', type: 'success' });
    } catch {
      setModal({ title: 'Saving failed', message: 'Could not save the edited test case.', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    try {
      await api.delete(`/testcases/${params.id}/`);
      router.push('/library');
    } catch {
      setShowDelete(false);
      setModal({ title: 'Delete failed', message: 'Could not delete the selected test case.', type: 'error' });
    }
  }

  return (
    <ProtectedPage>
      <button onClick={() => router.push('/library')} className="mb-5 inline-flex items-center gap-2 text-sm text-neutral-300 hover:text-white" type="button">
        <ArrowLeft size={18} /> Back to library
      </button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Test case details</h1>
          <p className="app-muted mt-1">Edit, reorder steps, save, delete, or export the selected test case.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {testCase?.id && <ExportButtons id={testCase.id} />}
          <button onClick={() => setShowDelete(true)} className="app-button-danger px-4 py-2 text-sm" type="button">
            Delete
          </button>
        </div>
      </div>

      {testCase ? (
        <TestCaseForm testCase={testCase} onChange={setTestCase} onSave={save} saving={saving} />
      ) : (
        <div className="app-card rounded-xl p-8 text-center app-muted">Loading...</div>
      )}

      <Modal
        open={showDelete}
        title="Delete test case?"
        message="This action will remove this test case from the library."
        type="confirm"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={remove}
        onClose={() => setShowDelete(false)}
      />
      <Modal open={Boolean(modal)} title={modal?.title || ''} message={modal?.message} type={modal?.type || 'info'} onClose={() => setModal(null)} />
    </ProtectedPage>
  );
}
