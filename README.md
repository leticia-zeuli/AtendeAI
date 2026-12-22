# AtendeAI — projeto demonstrativo

## Executar localmente
1. Instale Python 3.10 ou superior.
2. No terminal, dentro desta pasta, execute:
   `python -m venv .venv`
3. Windows: `.venv\\Scripts\\activate`
4. `pip install -r requirements.txt`
5. `uvicorn app:app --reload`
6. Acesse http://127.0.0.1:8000

## Funcionalidades do protótipo
- Navegação entre as áreas.
- Chat com backend FastAPI; sem chave de API usa respostas demonstrativas por regras.
- Criar solicitações de demonstração e alterar seu status clicando na linha.
- Criar, editar e excluir artigos na base de conhecimento (alterações em memória no navegador).
- Pausar/ativar o fluxo ilustrativo.
- Registrar convites demonstrativos de equipe.
- Editar e salvar nome do espaço e nome do assistente no armazenamento local do navegador.
- Pesquisar conversas, selecionar conversas e filtrar solicitações.

## Limitações importantes
Este é um protótipo de portfólio. Os registros criados nas telas não são gravados em banco de dados e podem desaparecer ao recarregar a página (as configurações ficam salvas localmente). Não há login, múltiplos usuários, CRM nem conexão real com WhatsApp/Instagram. A IA generativa exige configurar `OPENAI_API_KEY` no ambiente; sem ela, o chat usa respostas por regras. Não use dados reais de clientes.

## Página de portfólio
Depois de iniciar o servidor, acesse `http://127.0.0.1:8000/portfolio` para visualizar a página de apresentação do projeto. A página utiliza as capturas reais incluídas em `static/assets/` e apresenta o escopo e as limitações do protótipo.
