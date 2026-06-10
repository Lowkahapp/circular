/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Lazy initialization of Gemini client
let genAI: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing. Please add it via Settings > Secrets panel.');
    }
    genAI = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genAI;
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// AI Semantic Search API
app.post('/api/search', async (req, res) => {
  const { query, items } = req.body;

  if (!query || typeof query !== 'string' || !query.trim()) {
    return res.status(400).json({ error: 'Search query is required' });
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.json({ matches: [], method: 'fallback (empty list)' });
  }

  console.log(`[Semantic Search] Query received: "${query}" across ${items.length} dishes.`);

  try {
    const aiClient = getGeminiClient();

    // Prepare system instruction and prompt
    const prompt = `You are an AI-powered culinary search assistant for "Ozooba", an Indian home-cooked meal marketplace.
Your task is to analyze the user's semantic search query and evaluate a list of candidate meals paired with their neighborhood home kitchens.
The user is looking for traditional home foods, unique dishes, special ingredients, specific cuisines, chefs, dietary requirements, or specific flavors.

User Search Query: "${query}"

Here is the list of candidates currently scheduled and available in the user's city in JSON format:
${JSON.stringify(items)}

Evaluate each candidate meal on how well it satisfies the semantic intent, ingredients, cuisine, flavors, diet, or chef name requested by the user.
Rate each candidate on a relevance score from 0.0 (completely irrelevant) to 10.0 (exact match).
Only return candidates that have a score of 1.0 or higher.
If none of the candidates match, return an empty array.

Return a JSON array of match results. Each result should include:
- "id": the candidate "mealId"
- "score": relevance score (float between 1.0 and 10.0)
- "reason": a very brief, friendly 1-sentence description on why this item fits the user's search query (mention ingredients, flavor notes, or chef expertise).`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              score: { type: Type.NUMBER, description: 'Relevance score from 1.0 to 10.0' },
              reason: { type: Type.STRING, description: 'Short 1-sentence reason linking item to search query' }
            },
            required: ['id', 'score', 'reason']
          }
        },
        temperature: 0.1, // low temperature for precise, deterministic search mapping
      }
    });

    const responseText = response.text || '[]';
    const matches = JSON.parse(responseText.trim());

    console.log(`[Semantic Search] Successfully retrieved ${matches.length} matches from Gemini.`);
    return res.json({ matches, method: 'gemini' });

  } catch (error: any) {
    console.error('[Semantic Search Error] Gemini API failed or is unconfigured. Falling back to key-value regex search.', error.message);
    
    // Fallback: simple text keyword matching in description/title/chefname/cuisine
    const matches = items.map(item => {
      const searchText = `${item.mealTitle} ${item.mealDescription} ${item.cuisineType} ${item.kitchenName} ${item.chefName} ${item.dietaryTag}`.toLowerCase();
      const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 2);
      
      let matchedTermsCount = 0;
      queryTerms.forEach(term => {
        if (searchText.includes(term)) matchedTermsCount++;
      });

      // Calculate simple mock score
      let score = 0;
      if (searchText.includes(query.toLowerCase())) {
        score = 9.0;
      } else if (matchedTermsCount > 0) {
        score = 4.0 + (matchedTermsCount * 1.5);
      }

      return {
        id: item.mealId,
        score,
        reason: score > 0 ? `Matches keyword(s) from your search.` : ''
      };
    }).filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score);

    return res.json({ 
      matches, 
      method: 'regex-fallback',
      warning: 'Gemini semantic search was unavailable (falling back to keywords)' 
    });
  }
});

// Configure Vite middleware or static serving
async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

startServer();
