import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { text, parameters } = await request.json()

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 })
    }

    // Build the prompt based on parameters
    const buildPrompt = () => {
      let prompt = `Rewrite the following text with these specific adjustments:\n\n`

      // Tone adjustment (0 = very direct, 10 = very friendly)
      if (parameters.tone <= 3) {
        prompt += `- Use a direct, straightforward tone without unnecessary pleasantries\n`
      } else if (parameters.tone >= 7) {
        prompt += `- Use a warm, friendly, and approachable tone\n`
      } else {
        prompt += `- Use a balanced, professional tone\n`
      }

      // Length adjustment (0 = very concise, 10 = detailed)
      if (parameters.length <= 3) {
        prompt += `- Make it very concise and brief, removing any unnecessary words\n`
      } else if (parameters.length >= 7) {
        prompt += `- Expand with more detail and explanation where appropriate\n`
      } else {
        prompt += `- Keep a moderate length, neither too brief nor too verbose\n`
      }

      // Formality adjustment (0 = very casual, 10 = very technical/formal)
      if (parameters.formality <= 3) {
        prompt += `- Use casual, conversational language and contractions\n`
      } else if (parameters.formality >= 7) {
        prompt += `- Use formal, technical language with precise terminology\n`
      } else {
        prompt += `- Use professional but accessible language\n`
      }

      // Creativity adjustment (0 = stay very close to original, 10 = extensive rewording)
      if (parameters.creativity <= 3) {
        prompt += `- Stay very close to the original meaning and structure, making minimal changes\n`
      } else if (parameters.creativity >= 7) {
        prompt += `- Feel free to restructure and rephrase extensively while preserving the core message\n`
      } else {
        prompt += `- Make moderate changes to improve clarity and flow\n`
      }

      prompt += `\nOriginal text: "${text}"\n\nRewritten text:`
      return prompt
    }

    const { text: rewordedText } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt: buildPrompt(),
      maxTokens: 1000,
    })

    return NextResponse.json({
      rewordedText: rewordedText.trim(),
      originalText: text,
      parameters,
    })
  } catch (error) {
    console.error("Error in reword API:", error)
    return NextResponse.json({ error: "Failed to reword text" }, { status: 500 })
  }
}
