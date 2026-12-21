import { useState } from 'react';

export default function AnswerForm({ onSubmit }) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onSubmit(text);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write an answer…"
        aria-label="Your answer"
        maxLength={1000}
        required
      />
      <button type="submit" disabled={submitting}>
        {submitting ? 'Posting…' : 'Answer'}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
