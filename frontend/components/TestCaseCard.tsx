import Link from 'next/link';
import { TestCase } from '@/types/testCase';

interface Props {
  testCase: TestCase;
  onDelete?: (id: number) => void;
}

export default function TestCaseCard({ testCase, onDelete }: Props) {
  return (
    <div className="app-card rounded-xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{testCase.title}</h3>
          <p className="app-muted mt-1 text-sm">
            {testCase.test_type} • {testCase.framework}
          </p>
          {testCase.created_at && <p className="mt-1 text-xs text-neutral-500">Created: {new Date(testCase.created_at).toLocaleString()}</p>}
        </div>
        <div className="flex gap-2">
          <Link href={`/testcases/${testCase.id}`} className="app-button px-3 py-2 text-sm">
            View/Edit
          </Link>
          {onDelete && testCase.id && (
            <button onClick={() => onDelete(testCase.id!)} className="app-button-danger px-3 py-2 text-sm" type="button">
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
