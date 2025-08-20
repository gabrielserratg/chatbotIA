import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "Nenhum arquivo enviado" }, { status: 400 })
    }

    // Verifica o tipo de arquivo
    const allowedTypes = [
      "text/plain",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/markdown",
    ]

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Tipo de arquivo não suportado" }, { status: 400 })
    }

    let content = ""

    if (file.type === "text/plain" || file.type === "text/markdown") {
      content = await file.text()
    } else if (file.type === "application/pdf") {
      // Para PDFs, você precisaria de uma biblioteca como pdf-parse
      // Por simplicidade, vamos retornar uma mensagem
      content = "Arquivo PDF detectado. Para processar PDFs, instale a biblioteca pdf-parse."
    } else {
      content = "Arquivo detectado, mas processamento específico não implementado para este tipo."
    }

    return NextResponse.json({ content })
  } catch (error) {
    console.error("Erro no upload:", error)
    return NextResponse.json({ error: "Erro ao processar arquivo" }, { status: 500 })
  }
}
