export const dynamic = 'force-dynamic'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb' }}>
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h2 style={{ fontSize: '2.25rem', fontWeight: 'bold', color: '#111827', marginBottom: '1rem' }}>404</h2>
        <p style={{ color: '#4b5563', marginBottom: '1.5rem' }}>Page not found</p>
        <a
          href="/"
          style={{ padding: '0.5rem 1rem', backgroundColor: '#2563eb', color: 'white', borderRadius: '0.5rem', display: 'inline-block', textDecoration: 'none' }}
        >
          Go home
        </a>
      </div>
    </div>
  )
}
