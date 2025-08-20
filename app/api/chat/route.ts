import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { messages, config, type } = await req.json()

    const apiKey = process.env.GROQ_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY não configurada. Adicione sua chave nas variáveis de ambiente." },
        { status: 500 },
      )
    }

    let systemPrompt = config.systemPrompt

    if (type === "file") {
      systemPrompt +=
        "\n\nVocê está analisando um arquivo enviado pelo usuário. Forneça insights úteis sobre o conteúdo."
    } else if (type === "website") {
      systemPrompt +=
        "\n\nVocê está analisando conteúdo de um website. Resuma as informações principais e forneça insights relevantes."
    } else if (type === "qa") {
      systemPrompt +=
        "\n\nVocê está respondendo uma pergunta baseada em um contexto específico. Use apenas as informações fornecidas no contexto para responder."
    }

    const chatMessages = [
      { role: "system", content: systemPrompt },
      ...messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
    ]

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: chatMessages,
        max_tokens: 2000,
        temperature: config.temperature || 0.7,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error?.message || `HTTP ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices[0]?.message?.content || "Desculpe, não consegui gerar uma resposta."

    return NextResponse.json({ content })
  } catch (error) {
    console.error("Erro na API de chat:", error)

    let errorMessage = "Erro desconhecido"

    if (error instanceof Error) {
      if (error.message.includes("exceeded your current quota")) {
        errorMessage = "Cota do Groq excedida. Verifique seu plano e detalhes de cobrança"
      } else if (error.message.includes("Invalid API key")) {
        errorMessage = "Chave da API Groq inválida. Verifique se a GROQ_API_KEY está correta"
      } else if (error.message.includes("Rate limit")) {
        errorMessage = "Limite de taxa excedido. Aguarde alguns segundos e tente novamente"
      } else {
        errorMessage = error.message
      }
    }

    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
