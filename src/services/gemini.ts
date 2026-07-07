// Gemini API Service for JeevanAI
// Calls Google Gemini API to generate structured civic guidance for life events

export interface GeminiLifeEventResponse {
  summary: string
  requiredGovernmentServices: string[]
  requiredDocuments: string[]
  governmentSchemes: string[]
  timeline: Array<{ title: string; status: string; duration: string }>
  helpfulTips: string[]
  estimatedProcessingTime: string
  congratsText: string
  eventTitle: string
}

const GEMINI_SYSTEM_PROMPT = `You are JeevanAI, an expert Indian government civic assistant. When a user describes a life event, you must respond ONLY with valid JSON (no markdown, no backticks, no explanation) matching this exact schema:

{
  "summary": "A 2-3 sentence summary of what the citizen needs to do for this life event in India",
  "eventTitle": "Short title for this life event (e.g. 'Marriage & Family Transition')",
  "congratsText": "A congratulatory or supportive message with an emoji (e.g. 'Congratulations on your Marriage! 🎉')",
  "requiredGovernmentServices": ["Array of 4-6 specific Indian government services needed"],
  "requiredDocuments": ["Array of 4-6 specific documents the citizen needs"],
  "governmentSchemes": ["Array of 3-4 relevant Indian government schemes with full names"],
  "timeline": [
    {"title": "Step description", "status": "Completed", "duration": "Day 1"},
    {"title": "Step description", "status": "In Progress", "duration": "Day 7"},
    {"title": "Step description", "status": "Upcoming", "duration": "Day 15"},
    {"title": "Step description", "status": "Upcoming", "duration": "Day 30"}
  ],
  "helpfulTips": ["Array of 2-3 practical tips for the citizen"],
  "estimatedProcessingTime": "X - Y Days"
}

IMPORTANT RULES:
- All services, documents, and schemes must be real Indian government services
- Timeline must have exactly 4 steps with statuses: first "Completed", second "In Progress", rest "Upcoming"
- Response must be ONLY the JSON object, nothing else
- If the query is not about a life event, still provide helpful government-related guidance in the same JSON format
- Use specific Indian portal names (DigiLocker, UMANG, mParivahan, EPFO, etc.)`

export async function callGeminiAPI(userPrompt: string): Promise<GeminiLifeEventResponse | null> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('Gemini API key not configured. Returning null to use fallback responses.')
    return null
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${GEMINI_SYSTEM_PROMPT}\n\nUser life event: "${userPrompt}"` }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json'
          }
        })
      }
    )

    if (!response.ok) {
      console.error('Gemini API error:', response.status, response.statusText)
      return null
    }

    const data = await response.json()

    // Extract the text content from Gemini's response
    const textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!textContent) {
      console.error('No text content in Gemini response')
      return null
    }

    // Parse the JSON response
    const parsed: GeminiLifeEventResponse = JSON.parse(textContent)
    
    // Validate required fields exist
    if (!parsed.summary || !parsed.requiredGovernmentServices || !parsed.timeline) {
      console.error('Gemini response missing required fields')
      return null
    }

    return parsed
  } catch (error) {
    console.error('Gemini API call failed:', error)
    return null
  }
}
