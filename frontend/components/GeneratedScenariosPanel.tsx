'use client';

import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TestCase } from '@/types/testCase';
import TestCaseForm from './TestCaseForm';

interface Props {
  items: TestCase[];
  onChange: (items: TestCase[]) => void;
  onSaveAll: () => void;
  saving?: boolean;
}

export default function GeneratedScenariosPanel({ items, onChange, onSaveAll, saving }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(items.length > 0 ? 0 : null);

  useEffect(() => {
    if (items.length > 0 && openIndex === null) setOpenIndex(0);
    if (items.length === 0) setOpenIndex(null);
  }, [items.length, openIndex]);

  function updateItem(index: number, value: TestCase) {
    const next = [...items];
    next[index] = value;
    onChange(next);
  }

  if (items.length === 0) {
    return (
      <div className="app-card flex min-h-96 items-center justify-center rounded-xl p-6 text-center app-muted">
        Generated scenarios will appear here as minimized scenario/title dropdowns.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="app-card rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Generated scenarios</h2>
            <p className="app-muted mt-1 text-sm">Click a scenario/title dropdown to edit it before saving.</p>
          </div>
          <button onClick={onSaveAll} disabled={saving} className="app-button" type="button">
            {saving ? 'Saving...' : 'Save all scenarios'}
          </button>
        </div>
      </div>

      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <div key={index} className="app-card overflow-hidden rounded-xl">
            <button className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-neutral-900" type="button" onClick={() => setOpenIndex(isOpen ? null : index)}>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">Scenario {index + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{item.title || `Generated scenario ${index + 1}`}</h3>
              </div>
              {isOpen ? <ChevronDown /> : <ChevronRight />}
            </button>
            {isOpen && (
              <div className="border-t border-neutral-800 p-4">
                <TestCaseForm testCase={item} onChange={(next) => updateItem(index, next)} onSave={onSaveAll} saving={saving} saveLabel="Save all scenarios" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
