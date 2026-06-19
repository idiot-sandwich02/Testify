'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedPage from '@/components/ProtectedPage';
import api from '@/lib/api';
import { TestCase } from '@/types/testCase';

export default function DashboardPage() {
  const [testCases, setTestCases] = useState<TestCase[]>([]);

  useEffect(() => {
    api.get('/testcases/').then((response) => setTestCases(response.data));
  }, []);

  const smokeCount = testCases.filter((item) => item.framework === 'Smoke').length;
  const matCount = testCases.filter((item) => item.framework === 'MAT').length;
  const atCount = testCases.filter((item) => item.framework === 'AT').length;

  return (
    <ProtectedPage>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="app-muted mt-1">Simple overview of your saved test cases.</p>
        </div>
        <Link href="/generate" className="app-button">
          Generate test case
        </Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {[
          ['Total', testCases.length],
          ['Smoke', smokeCount],
          ['MAT', matCount],
          ['AT', atCount],
        ].map(([label, value]) => (
          <div key={label} className="app-card rounded-xl p-5">
            <p className="text-sm text-neutral-400">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
    </ProtectedPage>
  );
}
