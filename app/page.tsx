"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Upload, Send, Settings, FileText, Globe, MessageSquare, Type, Trash2 } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  type?: "text" | "file" | "website" | "qa"
}

interface ChatConfig {
  systemPrompt: string
  temperature: number
  model: string
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("chat")
  const [config, setConfig] = useState<ChatConfig>({
    systemPrompt: "Você é um assistente útil e inteligente. Responda de forma clara e precisa.",
    temperature: 0.7,
    model: "llama-3.3-70b-versatile",
  })

  // Estados para diferentes funcionalidades
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [qaContext, setQaContext] = useState("")
  const [qaQuestion, setQaQuestion] = useState("")
  const [textToProcess, setTextToProcess] = useState("")
  const [processingType, setProcessingType] = useState<"summarize" | "analyze" | "translate">("summarize")

  const fileInputRef = useRef<HTMLInputElement>(null)

  const sendMessage = async (content: string, type: "text" | "file" | "website" | "qa" = "text") => {
    if (!content.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
      type,
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          config,
          type,
        }),
      })

      if (!response.ok) {
        throw new Error("Erro na resposta da API")
      }

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content,
        timestamp: new Date(),
        type,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Desculpe, ocorreu um erro. Verifique se você configurou a API Key do Groq.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append("file", file)

    try {
      setIsLoading(true)
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()
      if (data.content) {
        await sendMessage(`Arquivo: ${file.name}\n\nConteúdo:\n${data.content}`, "file")
      }
    } catch (error) {
      console.error("Erro ao fazer upload:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleWebsiteAnalysis = async () => {
    if (!websiteUrl.trim()) return

    try {
      setIsLoading(true)
      const response = await fetch("/api/website", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: websiteUrl }),
      })

      const data = await response.json()
      if (data.content) {
        await sendMessage(`Website: ${websiteUrl}\n\nConteúdo extraído:\n${data.content}`, "website")
        setWebsiteUrl("")
      }
    } catch (error) {
      console.error("Erro ao analisar website:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleQA = async () => {
    if (!qaContext.trim() || !qaQuestion.trim()) return

    const qaContent = `Contexto: ${qaContext}\n\nPergunta: ${qaQuestion}`
    await sendMessage(qaContent, "qa")
    setQaContext("")
    setQaQuestion("")
  }

  const handleTextProcessing = async () => {
    if (!textToProcess.trim()) return

    let prompt = ""
    switch (processingType) {
      case "summarize":
        prompt = `Resuma o seguinte texto:\n\n${textToProcess}`
        break
      case "analyze":
        prompt = `Analise o seguinte texto:\n\n${textToProcess}`
        break
      case "translate":
        prompt = `Traduza o seguinte texto para o inglês:\n\n${textToProcess}`
        break
    }

    await sendMessage(prompt, "text")
    setTextToProcess("")
  }

  const clearChat = () => {
    setMessages([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">
            Chatbot Groq AI
          </h1>
          <p className="text-lg text-slate-600 font-medium">Assistente IA com funcionalidades avançadas usando Groq</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-white/80 backdrop-blur-sm border shadow-sm">
            <TabsTrigger
              value="chat"
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <MessageSquare className="w-4 h-4" />
              Chat
            </TabsTrigger>
            <TabsTrigger
              value="files"
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <FileText className="w-4 h-4" />
              Arquivos
            </TabsTrigger>
            <TabsTrigger
              value="website"
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Globe className="w-4 h-4" />
              Website
            </TabsTrigger>
            <TabsTrigger
              value="qa"
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <MessageSquare className="w-4 h-4" />
              Q&A
            </TabsTrigger>
            <TabsTrigger
              value="text"
              className="flex items-center gap-2 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Type className="w-4 h-4" />
              Texto
            </TabsTrigger>
          </TabsList>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mt-6">
            {/* Área principal do chat */}
            <div className="lg:col-span-3">
              <Card className="h-[700px] flex flex-col shadow-xl border-0 bg-white/95 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-t-lg">
                  <CardTitle className="text-xl font-semibold">Conversa</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearChat}
                    className="flex items-center gap-2 bg-white/20 border-white/30 text-white hover:bg-white/30"
                  >
                    <Trash2 className="w-4 h-4" />
                    Limpar
                  </Button>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col overflow-hidden p-6">
                  <div className="flex-1 overflow-hidden mb-4">
                    <ScrollArea className="h-[480px] pr-4">
                      <div className="space-y-4 p-2">
                        {messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl p-4 shadow-md ${
                                message.role === "user"
                                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                                  : "bg-gradient-to-r from-gray-50 to-gray-100 text-gray-800 border border-gray-200"
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                {message.type && (
                                  <Badge
                                    variant="secondary"
                                    className={`text-xs ${
                                      message.role === "user"
                                        ? "bg-white/20 text-white border-white/30"
                                        : "bg-blue-100 text-blue-700"
                                    }`}
                                  >
                                    {message.type}
                                  </Badge>
                                )}
                                <span
                                  className={`text-xs ${message.role === "user" ? "text-white/70" : "text-gray-500"}`}
                                >
                                  {message.timestamp.toLocaleTimeString()}
                                </span>
                              </div>
                              <div className="whitespace-pre-wrap break-words leading-relaxed">{message.content}</div>
                            </div>
                          </div>
                        ))}
                        {isLoading && (
                          <div className="flex justify-start">
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-4 shadow-md border border-gray-200">
                              <div className="flex items-center gap-3">
                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
                                <span className="text-gray-600 font-medium">Pensando...</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>

                  <Separator className="bg-gradient-to-r from-transparent via-gray-300 to-transparent" />

                  <TabsContent value="chat" className="mt-4">
                    <div className="flex gap-3">
                      <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Digite sua mensagem..."
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            sendMessage(input)
                            setInput("")
                          }
                        }}
                        disabled={isLoading}
                        className="flex-1 border-2 border-gray-200 focus:border-blue-400 rounded-xl px-4 py-3 text-base"
                      />
                      <Button
                        onClick={() => {
                          sendMessage(input)
                          setInput("")
                        }}
                        disabled={isLoading || !input.trim()}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-xl px-6 shadow-lg"
                      >
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="files" className="mt-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept=".txt,.pdf,.doc,.docx,.md"
                          className="hidden"
                        />
                        <Button
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isLoading}
                          className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-xl shadow-lg"
                        >
                          <Upload className="w-4 h-4" />
                          Fazer Upload
                        </Button>
                        <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                          Suporta: .txt, .pdf, .doc, .docx, .md
                        </span>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="website" className="mt-4">
                    <div className="flex gap-3">
                      <Input
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://exemplo.com"
                        disabled={isLoading}
                        className="flex-1 border-2 border-gray-200 focus:border-blue-400 rounded-xl px-4 py-3"
                      />
                      <Button
                        onClick={handleWebsiteAnalysis}
                        disabled={isLoading || !websiteUrl.trim()}
                        className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 rounded-xl px-6 shadow-lg"
                      >
                        Analisar
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="qa" className="mt-4">
                    <div className="space-y-3">
                      <Textarea
                        value={qaContext}
                        onChange={(e) => setQaContext(e.target.value)}
                        placeholder="Cole aqui o contexto ou documento..."
                        className="min-h-[100px] border-2 border-gray-200 focus:border-blue-400 rounded-xl resize-none"
                        disabled={isLoading}
                      />
                      <div className="flex gap-3">
                        <Input
                          value={qaQuestion}
                          onChange={(e) => setQaQuestion(e.target.value)}
                          placeholder="Faça sua pergunta sobre o contexto..."
                          disabled={isLoading}
                          className="flex-1 border-2 border-gray-200 focus:border-blue-400 rounded-xl px-4 py-3"
                        />
                        <Button
                          onClick={handleQA}
                          disabled={isLoading || !qaContext.trim() || !qaQuestion.trim()}
                          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 rounded-xl px-6 shadow-lg"
                        >
                          Perguntar
                        </Button>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="text" className="mt-4">
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <Button
                          variant={processingType === "summarize" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setProcessingType("summarize")}
                          className={processingType === "summarize" ? "bg-gradient-to-r from-blue-500 to-blue-600" : ""}
                        >
                          Resumir
                        </Button>
                        <Button
                          variant={processingType === "analyze" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setProcessingType("analyze")}
                          className={processingType === "analyze" ? "bg-gradient-to-r from-blue-500 to-blue-600" : ""}
                        >
                          Analisar
                        </Button>
                        <Button
                          variant={processingType === "translate" ? "default" : "outline"}
                          size="sm"
                          onClick={() => setProcessingType("translate")}
                          className={processingType === "translate" ? "bg-gradient-to-r from-blue-500 to-blue-600" : ""}
                        >
                          Traduzir
                        </Button>
                      </div>
                      <Textarea
                        value={textToProcess}
                        onChange={(e) => setTextToProcess(e.target.value)}
                        placeholder="Cole o texto que deseja processar..."
                        className="min-h-[100px] border-2 border-gray-200 focus:border-blue-400 rounded-xl resize-none"
                        disabled={isLoading}
                      />
                      <Button
                        onClick={handleTextProcessing}
                        disabled={isLoading || !textToProcess.trim()}
                        className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-xl py-3 shadow-lg"
                      >
                        Processar Texto
                      </Button>
                    </div>
                  </TabsContent>
                </CardContent>
              </Card>
            </div>

            {/* Painel de configurações */}
            <div className="lg:col-span-1">
              <Card className="shadow-xl border-0 bg-white/95 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-slate-600 to-slate-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Settings className="w-5 h-5" />
                    Configurações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 p-6">
                  <div>
                    <Label htmlFor="model" className="text-sm font-semibold text-gray-700">
                      Modelo
                    </Label>
                    <Input
                      id="model"
                      value={config.model}
                      onChange={(e) => setConfig((prev) => ({ ...prev, model: e.target.value }))}
                      placeholder="llama-3.3-70b-versatile"
                      className="mt-2 border-2 border-gray-200 focus:border-blue-400 rounded-lg"
                    />
                  </div>

                  <div>
                    <Label htmlFor="temperature" className="text-sm font-semibold text-gray-700">
                      Temperature: {config.temperature}
                    </Label>
                    <Slider
                      id="temperature"
                      min={0}
                      max={2}
                      step={0.1}
                      value={[config.temperature]}
                      onValueChange={(value) => setConfig((prev) => ({ ...prev, temperature: value[0] }))}
                      className="mt-3"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-2">
                      <span>Preciso</span>
                      <span>Criativo</span>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="systemPrompt" className="text-sm font-semibold text-gray-700">
                      System Prompt
                    </Label>
                    <Textarea
                      id="systemPrompt"
                      value={config.systemPrompt}
                      onChange={(e) => setConfig((prev) => ({ ...prev, systemPrompt: e.target.value }))}
                      placeholder="Defina o comportamento do assistente..."
                      className="min-h-[120px] mt-2 border-2 border-gray-200 focus:border-blue-400 rounded-lg resize-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <h4 className="font-semibold mb-3 text-gray-700">Estatísticas</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Mensagens:</span>
                        <Badge variant="secondary">{messages.length}</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Modelo:</span>
                        <span className="text-xs text-gray-500 truncate max-w-[100px]">{config.model}</span>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-600">Temperature:</span>
                        <Badge variant="outline">{config.temperature}</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
