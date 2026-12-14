# 1º Campeonato Brasileiro de Clipadores Amadores — @drpablomelo

Landing Page estática (HTML/CSS/JS) pronta para hospedar gratuitamente no **GitHub + Render (Static Site)** sem hibernação.

## Antes de publicar (2 minutos)
Abra o arquivo `app.js` e preencha no objeto `CONFIG`:
1. `WHATSAPP_GROUP_URL`: cole o link da sua **Comunidade / Grupo do WhatsApp**.
2. `META_PIXEL_ID`: cole o ID do seu **Pixel do Meta Ads** (dispara `PageView` e `Lead` automaticamente ao enviar o formulário).
3. `LEAD_WEBHOOK_URL` *(opcional)*: cole uma URL de webhook (Make, n8n ou Google Apps Script) se quiser salvar os 500+ inscritos automaticamente em uma planilha.

## Como subir no GitHub + Render
1. Crie um repositório no GitHub e envie os arquivos desta pasta (`index.html`, `styles.css`, `app.js`, `render.yaml`).
2. No [Render](https://render.com), clique em **New + → Static Site** (ou **Blueprint** para usar o `render.yaml` direto).
3. Conecte seu repositório do GitHub:
   - **Build Command:** *(deixe vazio)*
   - **Publish Directory:** `.`
4. Clique em **Deploy Static Site** e use o link gerado nos seus anúncios do Facebook/Instagram.
