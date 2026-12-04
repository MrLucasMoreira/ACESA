# Formulário "Associe-se" → Planilha Google

Cada solicitação enviada em `associe-se.html` vira uma linha na aba **Inscrições** de uma planilha da ACESA.

Faça tudo com a **conta Google da ACESA** (não com uma conta pessoal), para que a planilha e os dados fiquem com a Associação.

## 1. Criar a planilha e o script

1. Em [sheets.new](https://sheets.new), crie uma planilha chamada, por exemplo, **Inscrições — Associe-se ACESA**.
2. No menu da planilha: **Extensões → Apps Script**.
3. Apague o conteúdo do arquivo `Código.gs` e cole todo o conteúdo de [`Code.gs`](Code.gs).
4. (Opcional) Na linha `const EMAIL_AVISO = '';`, coloque entre as aspas o e-mail que deve receber um aviso a cada nova inscrição.
5. Salve (ícone de disquete).

## 2. Publicar como App da Web

1. Clique em **Implantar → Nova implantação**.
2. Em "Selecione o tipo", escolha **App da Web**.
3. Preencha:
   - **Executar como:** Eu (a conta da ACESA)
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar** e autorize o acesso quando o Google pedir. Aparece um aviso de "app não verificado": clique em **Avançado → Acessar (não seguro)**. É normal para scripts próprios.
5. Copie a **URL do App da Web** (termina em `/exec`).

"Qualquer pessoa" só permite **enviar** inscrições pela URL. Ninguém consegue ler a planilha por ela.

## 3. Ligar o site

Em `script.js`, cole a URL entre as aspas:

```js
const ASSOCIATION_FORM_ENDPOINT = "https://script.google.com/macros/s/XXXX/exec";
```

Publique o site e faça uma inscrição de teste. A aba **Inscrições** é criada sozinha no primeiro envio.

## Depois

- **Alterou o `Code.gs`?** Use **Implantar → Gerenciar implantações → editar (lápis) → Versão: Nova versão**. Assim a URL continua a mesma.
- **Acesso:** compartilhe a planilha só com quem analisa as inscrições (Diretoria). Ela contém CPF, endereço e data de nascimento.
- **Status:** a coluna "Status" começa como "Aguardando análise". A Diretoria pode atualizá-la à mão (Aprovado, Recusado…).
