import { useState } from 'react';
import { createReport } from '../api/api.js';

const REASONS = [
  { value: 'false_information', label: 'False information' },
  { value: 'harmful', label: 'Harmful or dangerous' },
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'other', label: 'Something else' },
];

// A small "Report" link that opens a short form under the post
export default function ReportButton({ targetType, targetId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('false_information');
  const [details, setDetails] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      await createReport(targetType, targetId, reason, details.trim() || undefined);
      setState('done');
    } catch (err) {
      setError(err.message);
      setState('idle');
      // "You already reported this" is final, so close the form
      if (/already reported/i.test(err.message)) setState('done');
    }
  }

  if (state === 'done') return <span className="meta">Reported. A moderator will review it.</span>;

  if (!open) {
    return (
      <button type="button" className="link-button subtle" onClick={() => setOpen(true)}>
        Report
      </button>
    );
  }

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <select value={reason} onChange={(e) => setReason(e.target.value)} aria-label="Reason">
        {REASONS.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <input
        type="text"
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        placeholder="Details (optional)"
        aria-label="Details"
        maxLength={500}
      />
      <button type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send report'}
      </button>
      <button type="button" className="link-button subtle" onClick={() => setOpen(false)}>
        Cancel
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
