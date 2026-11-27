# Sweet Piano Room

Um pequeno estúdio musical acolhedor para tocar, gravar e guardar melodias no navegador.

> Fan project não oficial, sem vínculo, patrocínio ou aprovação da Sanrio. My Sweet Piano é propriedade de seus respectivos titulares.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação e execução

```bash
npm install
npm run dev
```

Para validar e gerar a versão de produção:

```bash
npm run typecheck
npm run build
npm run preview
```

O projeto é uma SPA Vite compatível com hospedagem na Vercel. O `vercel.json` encaminha as rotas do React Router para a aplicação.

## Áudio e dados

O Tone.js cria um timbre sintetizado temporário, sem samples externos. O contexto de áudio é iniciado somente após a primeira interação do usuário.

Músicas são guardadas como eventos JSON no LocalStorage, não como arquivos de áudio. Preferências do instrumento e do piano também ficam no navegador atual. Limpar os dados do navegador pode apagar suas composições. A interface de repositório separa a persistência da aplicação para permitir uma futura implementação remota.

## Assets e créditos

A imagem `src/assets/characters/my-sweet-piano.jpg` foi fornecida pela usuária e aparece acima do piano. My Sweet Piano é propriedade de seus respectivos titulares; este é um fan project não oficial. Não há samples de áudio ou fontes externas; o som é sintetizado pelo Tone.js e a interface usa fontes do sistema. Lucide React, Motion, React, React Router, Vite e Tone.js são dependências de seus respectivos projetos e licenças.

