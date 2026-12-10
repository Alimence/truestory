import { useState } from 'react';

export default function PostForm({ onSubmit }) {
  const [type, setType] = useState('claim');
  const [body, setBody] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [evidenceDescription, setEvidenceDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit({
        type,
        body,
        evidenceUrl: type === 'claim' ? evidenceUrl : '',
        evidenceDescription,
      });
      // Success: clear the form
      setBody('');
      setEvidenceUrl('');
      setEvidenceDescription('');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h2>Add to this event</h2>

      <div className="type-choice">
        <label>
          <input
            type="radio"
            name="type"
            value="claim"
            checked={type === 'claim'}
            onChange={() => setType('claim')}
          />{' '}
          Claim
        </label>
        <label>
          <input
            type="radio"
            name="type"
            value="question"
            checked={type === 'question'}
            onChange={() => setType('question')}
          />{' '}
          Question
        </label>
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={type === 'claim' ? 'State what you know…' : 'Ask something about this event…'}
        rows={3}
        maxLength={1000}
        required
      />

      {type === 'claim' && (
        <div className="evidence-fields">
          <input
            type="url"
            value={evidenceUrl}
            onChange={(e) => setEvidenceUrl(e.target.value)}
            placeholder="Evidence link (https://…), optional but recommended"
          />
          <input
            type="text"
            value={evidenceDescription}
            onChange={(e) => setEvidenceDescription(e.target.value)}
            placeholder="What does this link show? (optional)"
            maxLength={200}
          />
        </div>
      )}

      {formError && <p className="error">{formError}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Posting…' : 'Post'}
      </button>
    </form>
  );
}