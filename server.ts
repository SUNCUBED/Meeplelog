import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route for BGG Thumbnail Proxy to avoid CORS
  app.get('/api/bgg/thumbnail', async (req, res) => {
    const title = req.query.title as string;
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    try {
      console.log(`[BGG Proxy] Searching for: ${title}`);
      
      const headers = {
        'User-Agent': 'MeepleLog/1.0 (+https://github.com/google/ai-studio-build)',
      };

      // Helper to search BGG and return ID
      const findBggId = async (query: string, exact = true) => {
        const url = `https://boardgamegeek.com/xmlapi2/search?query=${encodeURIComponent(query)}&type=boardgame${exact ? '&exact=1' : ''}`;
        const res = await fetch(url, { headers });
        const text = await res.text();
        const match = text.match(/<item[^>]*\bid="(\d+)"/i);
        return match ? match[1] : null;
      };

      let bggId: string | null = null;
      
      // Step 1: Try exact match with the full title
      bggId = await findBggId(title, true);

      // Step 2: If not found and title has Chinese + English, try to extract parts
      if (!bggId) {
        // Split by common separators: space, dash, slash, brackets
        const parts = title.split(/[\s\-\/\(\)\[\]]+/).filter(p => p.trim().length > 1);
        
        // Try to find an English part first (most likely to be on BGG)
        const englishPart = parts.find(p => /^[a-zA-Z0-9\s':]+$/.test(p));
        if (englishPart) {
          console.log(`[BGG Proxy] Trying English part: ${englishPart}`);
          bggId = await findBggId(englishPart, true);
        }

        // If still no ID, try largest segments
        if (!bggId) {
          for (const part of parts) {
            console.log(`[BGG Proxy] Trying segment: ${part}`);
            bggId = await findBggId(part, false);
            if (bggId) break;
          }
        }
      }

      // Final fallback: fuzzy match on original title
      if (!bggId) {
        bggId = await findBggId(title, false);
      }
      
      if (!bggId) {
        console.log(`[BGG Proxy] No ID found for: ${title}`);
        return res.json({ thumbnail: null });
      }
      
      console.log(`[BGG Proxy] Found BGG ID: ${bggId} for ${title}`);
      
      // 3. Fetch game details using the ID
      const thingUrl = `https://boardgamegeek.com/xmlapi2/thing?id=${bggId}`;
      const thingResponse = await fetch(thingUrl, { headers });
      const thingText = await thingResponse.text();
      
      // Extract thumbnail URL
      const thumbMatch = thingText.match(/<thumbnail>([^<]+)<\/thumbnail>/i);
      let thumbnail = thumbMatch ? thumbMatch[1].trim() : null;
      
      const nameMatch = thingText.match(/<name type="primary"[^>]*value="([^"]+)"/i);
      const bggTitle = nameMatch ? nameMatch[1] : null;
      
      if (thumbnail && thumbnail.startsWith('//')) {
        thumbnail = 'https:' + thumbnail;
      }
      
      console.log(`[BGG Proxy] Thumbnail for ${title}: ${thumbnail ? 'Found' : 'Not Found'}, bggTitle: ${bggTitle}`);
      res.json({ thumbnail, bggId, bggTitle });
    } catch (error) {
      console.error('Error in BGG proxy:', error);
      res.status(500).json({ error: 'Failed to fetch from BGG' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
