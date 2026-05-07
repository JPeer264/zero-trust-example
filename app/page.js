import { submitFeedback } from './actions'

export default function Home() {
  return (
    <main>
      <h1>Product Feedback Form</h1>
      <p>This is a demo app vulnerable to CVE-2025-55182 (React2Shell).</p>
      <p><strong>For security research only.</strong></p>

      <form action={submitFeedback} style={{ marginTop: '2rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="name">Name:</label><br />
          <input type="text" id="name" name="name" style={{ padding: '0.5rem', width: '100%' }} />
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <label htmlFor="feedback">Feedback:</label><br />
          <textarea id="feedback" name="feedback" rows="4" style={{ padding: '0.5rem', width: '100%' }} />
        </div>
        <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
          Submit Feedback
        </button>
      </form>

      <div style={{ marginTop: '3rem', padding: '1rem', backgroundColor: '#f0f0f0', borderRadius: '4px' }}>
        <h3>Vulnerability Info</h3>
        <p>This app uses React 19.0.0 with Server Actions, which is vulnerable to unsafe deserialization (CWE-502).</p>
        <p>The RSC protocol allows crafted payloads to achieve pre-auth RCE.</p>
      </div>
    </main>
  )
}
