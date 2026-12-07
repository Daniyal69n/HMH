export default function Loader() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(180deg, rgba(244, 249, 255, 0.96) 0%, rgba(231, 240, 251, 0.96) 100%)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 999999,
    }}>
      <div style={{
        position: 'relative',
        width: '80px',
        height: '80px',
        marginBottom: '20px'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          border: '4px solid rgba(37, 99, 235, 0.18)',
          borderTop: '4px solid #2563eb',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <img 
          src="/logo.jpg" 
          alt="HMHPro Logo" 
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid #d4a024'
          }}
        />
      </div>
      <h2 style={{
        color: '#0f2342',
        fontFamily: 'var(--font-manrope), sans-serif',
        fontSize: '1.2rem',
        fontWeight: '700',
        letterSpacing: '0.5px',
        margin: 0
      }}>
        Loading HMHPro...
      </h2>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
