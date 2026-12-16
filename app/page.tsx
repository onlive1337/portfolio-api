export default function Home() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Portfolio API Documentation</h1>

      <h2>Available Endpoints:</h2>

      <h3>GET /api/health</h3>
      <p>Returns API health status and diagnostics</p>

      <h3>GET /api/koito</h3>
      <p>Returns current playing track from Koito</p>

      <h3>GET /api/discord</h3>
      <p>Returns Discord presence status via Lanyard</p>

      <h3>GET /api/steam</h3>
      <p>Returns current or recent game activity from Steam</p>

      <h3>GET /api/github</h3>
      <p>Returns pinned repositories from GitHub</p>

      <p>Note: This API is intended for use with https://onswix.me</p>
    </div>
  )
}
