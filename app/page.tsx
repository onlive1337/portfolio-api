export default function Home() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>Portfolio API Documentation</h1>
      
      <h2>Available Endpoints:</h2>
      
      <h3>GET /api/spotify</h3>
      <p>Returns current playing track from Spotify</p>

      <h3>GET /api/koito</h3>
      <p>Returns current playing track from Koito</p>

      <h3>GET /api/lastfm</h3>
      <p>Returns current playing track from lastfm</p>

      <h3>GET /api/statsfm</h3>
      <p>Returns current playing track from Stats.fm</p>
      
      <h3>GET /api/yandex</h3>
      <p>Returns current playing track from Yandex Music</p>
      
      <h3>GET /api/steam</h3>
      <p>Returns current or recent game activity from Steam</p>
      
      <h3>GET /api/github</h3>
      <p>Returns pinned repositories from GitHub</p>
      
      <h3>GET /api/discord</h3>
      <p>Returns discord status</p>
      
      <p>Note: This API is intended for use with https://onswix.me</p>
    </div>
  )
}