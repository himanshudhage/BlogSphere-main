const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const generateBlogContent = async (req, res) => {
    try {
        const { topic, category, tone = 'professional' } = req.body;

        if (!topic || !category) {
            return res.status(400).json({ message: "Topic and category are required" });
        }

         const apiKey = process.env.GEMINI_API_KEY;

        const prompt = `Write a high-quality blog post on the topic "${topic}" under the "${category}" category, using a clear and engaging "${tone}" tone.

Requirements:

- Create a catchy, SEO-friendly title
- Write 500–700 words of original, well-structured content
- Use short, readable paragraphs with proper flow
- Add relevant emojis where they enhance readability (not excessive)
- Include an engaging introduction, informative body, and a strong conclusion
- Keep the language simple, professional, and reader-friendly

Format your response as plain text:
1. First line: The blog title
2. Then: The full blog content in well-formatted paragraphs

Important: Do NOT use any markdown symbols like *, #, -, **, or any formatting symbols. Use only plain text with regular paragraphs and sentences.

Do NOT return JSON format. Return only the title on the first line, followed by the blog content in plain text.`;

        // Use REST API directly to list available models first
        let availableModels = [];
        try {
            const https = require('https');
            const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
            
            const listData = await new Promise((resolve, reject) => {
                https.get(listUrl, (res) => {
                    let data = '';
                    res.on('data', (chunk) => { data += chunk; });
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(data));
                        } catch (e) {
                            reject(e);
                        }
                    });
                }).on('error', reject);
            });

            if (listData && listData.models) {
                availableModels = listData.models
                    .filter(m => m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent'))
                    .map(m => m.name.replace('models/', ''));
                console.log('Available models:', availableModels);
            }
        } catch (listError) {
            console.log('Could not list models, will try default models:', listError.message);
        }


        const genAI = new GoogleGenerativeAI(apiKey);
        const modelNames = availableModels.length > 0 
            ? availableModels 
            : ["gemini-pro", "gemini-1.5-pro", "gemini-1.5-flash"];
        
        let generatedText = '';
        let lastError = null;

        // Try each model until one works
        for (const modelName of modelNames) {
            try {
                const cleanModelName = modelName.replace('models/', '');
                console.log(`Trying model: ${cleanModelName}`);
                const model = genAI.getGenerativeModel({ model: cleanModelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                generatedText = response.text()?.trim() || '';
                if (generatedText) {
                    console.log(`Successfully used model: ${cleanModelName}`);
                    break;
                }
            } catch (modelError) {
                console.log(`Model ${modelName} failed:`, modelError.message);
                lastError = modelError;
                continue;
            }
        }

        // If all models failed, throw the last error
        if (!generatedText) {
            throw lastError || new Error('All models failed. Please check your API access.');
        }

        if (!generatedText) {
            return res.status(500).json({ message: 'Empty response from AI model' });
        }

        // Clean the generated text (remove markdown code blocks if any)
        generatedText = generatedText.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

        // Extract title and content from plain text format
        let title = topic;
        let content = generatedText;

        // Try to extract title from first line
        const lines = generatedText.split('\n').filter(line => line.trim().length > 0);
        if (lines.length > 0) {
            // First non-empty line is likely the title
            const firstLine = lines[0].trim();
            // If first line is reasonable length for a title (less than 100 chars), use it
            if (firstLine.length < 100 && !firstLine.toLowerCase().includes('introduction')) {
                title = firstLine;
                // Rest of the content
                content = lines.slice(1).join('\n').trim();
            }
        }

        // If content is empty, use the full generated text
        if (!content || content.trim().length === 0) {
            content = generatedText;
        }

        // Clean up the content - remove any remaining JSON artifacts
        content = content.replace(/\{[\s\S]*?\}/g, '').trim();
        
        // If we still have JSON-like structure, try to parse it as fallback
        const jsonMatch = content.match(/\{[\s\S]*"title"[\s\S]*"content"[\s\S]*\}/);
        if (jsonMatch) {
            try {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed.title) title = parsed.title;
                if (parsed.content) content = parsed.content;
            } catch (e) {
                // Ignore JSON parse errors, use plain text
            }
        }

        res.json({
            success: true,
            data: {
                title: title.trim(),
                description: content.trim(),
                category: category
            }
        });

    } catch (error) {
        console.error('AI generation error:', error);
        console.error('Error message:', error.message);
        console.error('Error details:', JSON.stringify(error, null, 2));
        
        let errorMessage = "Failed to generate blog content. Please try again.";
        const lowerMsg = error.message?.toLowerCase() || '';
        const errorString = JSON.stringify(error).toLowerCase();
        
        if (lowerMsg.includes('api_key') || lowerMsg.includes('api key') || errorString.includes('api_key')) {
            errorMessage = "Invalid API key. Please check your Gemini API key.";
        } else if (lowerMsg.includes('quota') || lowerMsg.includes('limit')) {
            errorMessage = "API quota exceeded. Please try again later.";
        } else if (lowerMsg.includes('model') || errorString.includes('model')) {
            errorMessage = `Model not found. Error: ${error.message}. Please check your API access and model availability.`;
        } else if (error.message) {
            errorMessage = `Error: ${error.message}`;
        }
        
        res.status(500).json({ 
            message: errorMessage,
            error: process.env.NODE_ENV === 'development' ? error.message : undefined,
            details: process.env.NODE_ENV === 'development' ? error : undefined
        });
    }
};

module.exports = {
    generateBlogContent
}

