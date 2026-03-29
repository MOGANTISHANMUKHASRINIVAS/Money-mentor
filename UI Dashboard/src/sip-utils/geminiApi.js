const API_KEY = "AIzaSyAAWK_7nEGYruZRF4aL7SQkXDDjNuIKI0M";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;

export async function fetchLiveFunds(profile, strategy) {
  const prompt = `
  You are an expert Indian mutual fund advisor. Based on the user's financial profile and the recommended asset allocation, suggest exactly 3-4 specific, high-performing Indian mutual funds right now that fit the criteria.
  
  User Profile:
  - Age: ${profile.age}
  - Goal: ${profile.goal}
  - Horizon: ${profile.horizon} years
  - Risk Tolerance: ${profile.riskTolerance}
  
  Recommended Strategy Context:
  - Required Types: ${strategy.fundTypes.join(", ")}
  
  Instructions:
  - Provide specific, well-known mutual fund names in the Indian market EXACTLY as they appear in AMFI databases.
  - Prefer "Direct Plan - Growth" variants.
  - Do NOT include any intro or conversational text.
  - Return ONLY a valid JSON array of strings containing the exact fund names.
  - Example: ["SBI Long Term Equity Fund - Direct Plan - Growth", "Nippon India Value Fund - Direct Plan - Growth"]
  `;

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      }),
    });

    if (!response.ok) {
        console.error("Gemini API error", await response.text());
        return ["Parag Parikh Flexi Cap Fund", "SBI Small Cap Fund", "HDFC Mid-Cap Opportunities Fund"]; // fallback
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    // Clean and parse JSON
    if (rawText) {
        const cleanedText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        const funds = JSON.parse(cleanedText);
        
        if (Array.isArray(funds) && funds.length > 0) {
           return funds;
        }
    }
    
    return strategy.fundTypes; // fallback to generic names if parsing fails
  } catch (error) {
    console.error("Failed to fetch from Gemini:", error);
    return strategy.fundTypes; // fallback to generic names
  }
}
