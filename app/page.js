import ScraperUI from '@/components/ScraperUI';

export default function Home() {
  return (
    <main>
      <div className="container" style={{ padding: '60px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h1 style={{ 
            fontSize: '3.2rem', 
            fontWeight: '800',
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #0d9488 0%, #10b981 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            InstaLead Scraper
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
            Find small businesses on Instagram and scale your web development agency with high-quality leads.
          </p>
        </div>
        
        <ScraperUI />
      </div>

      <footer style={{ 
        textAlign: 'center', 
        padding: '40px', 
        borderTop: '1px solid var(--border)',
        marginTop: '80px',
        color: 'var(--text-muted)'
      }}>
        &copy; 2026 InstaLead Pro. Built with Premium Aesthetics.
      </footer>
    </main>
  );
}
