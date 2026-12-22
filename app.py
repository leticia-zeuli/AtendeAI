import os
from datetime import datetime
from typing import Optional
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI(title="AtendeAI", version="1.0.0")
app.mount("/static", StaticFiles(directory="static"), name="static")

FAQ = [
    {"q": "Quais são os horários de atendimento?", "a": "Nosso atendimento humano funciona de segunda a sexta, das 9h às 18h. O assistente virtual fica disponível 24 horas por dia."},
    {"q": "Como acompanho meu pedido?", "a": "Envie o número do pedido nesta conversa. Nossa equipe poderá consultar o andamento e retornar com uma atualização."},
    {"q": "Quais formas de pagamento são aceitas?", "a": "Aceitamos Pix, cartões de crédito e débito. As opções disponíveis aparecem na etapa de pagamento."},
    {"q": "Como falar com uma pessoa?", "a": "Posso encaminhar sua solicitação para nossa equipe. Basta escrever “falar com atendente”."},
]
DEMO_REPLIES = {
    "pedido": "Claro! Para consultar seu pedido, preciso do número da compra. Vou organizar sua solicitação na categoria **Pedidos**.",
    "pagamento": "Posso ajudar com pagamentos! Aceitamos Pix, cartões de crédito e débito. Se houve algum erro, posso direcionar o caso para **Financeiro**.",
    "entrega": "Vamos verificar isso. Me informe o número do pedido e o CEP de entrega para que a equipe possa analisar o prazo.",
    "humano": "Sem problemas. Vou encaminhar você para um atendente humano. Sua solicitação foi classificada como **Atendimento humano**.",
    "default": "Entendi sua solicitação! Posso ajudar com pedidos, pagamentos, entregas e dúvidas gerais. Se preferir, também posso encaminhar você para uma pessoa da equipe."
}

class ChatRequest(BaseModel):
    message: str
    history: Optional[list] = []

@app.get("/", response_class=HTMLResponse)
def home():
    with open("static/index.html", encoding="utf-8") as f:
        return f.read()

@app.get("/api/health")
def health():
    return {"status": "online", "service": "AtendeAI"}

@app.get("/api/faq")
def faq():
    return FAQ

@app.post("/api/chat")
def chat(payload: ChatRequest):
    message = payload.message.strip()
    if not message:
        return {"reply": "Pode me contar um pouco mais sobre como posso ajudar?", "category": "Geral", "handoff": False}

    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=api_key)
            response = client.responses.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
                instructions=(
                    "Você é o assistente virtual da AtendeAI, uma empresa demonstrativa. "
                    "Responda em português brasileiro, com clareza e cordialidade. "
                    "Não invente dados de pedidos, pagamentos ou políticas. "
                    "Quando precisar de dados internos, solicite as informações ou encaminhe para uma pessoa."
                ),
                input=message
            )
            reply = response.output_text
        except Exception:
            reply = "No momento não consegui acessar o serviço de IA. Posso registrar sua solicitação para a equipe."
    else:
        low = message.lower()
        if any(x in low for x in ["humano", "atendente", "pessoa", "falar com alguém"]):
            reply = DEMO_REPLIES["humano"]
        elif any(x in low for x in ["pedido", "compra", "rastreio", "rastrear"]):
            reply = DEMO_REPLIES["pedido"]
        elif any(x in low for x in ["pagamento", "pix", "cartão", "cobrança"]):
            reply = DEMO_REPLIES["pagamento"]
        elif any(x in low for x in ["entrega", "frete", "prazo"]):
            reply = DEMO_REPLIES["entrega"]
        else:
            reply = DEMO_REPLIES["default"]

    low = message.lower()
    if any(x in low for x in ["humano", "atendente", "pessoa"]):
        category, handoff = "Atendimento humano", True
    elif any(x in low for x in ["pedido", "compra", "rastreio"]):
        category, handoff = "Pedidos", False
    elif any(x in low for x in ["pagamento", "pix", "cartão"]):
        category, handoff = "Financeiro", False
    elif any(x in low for x in ["entrega", "frete", "prazo"]):
        category, handoff = "Entrega", False
    else:
        category, handoff = "Dúvidas gerais", False

    return {"reply": reply, "category": category, "handoff": handoff, "timestamp": datetime.now().isoformat()}

@app.get('/portfolio', response_class=HTMLResponse)
def portfolio():
    with open('static/portfolio.html', encoding='utf-8') as f:
        return f.read()
