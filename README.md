<p align="center">
  <img src="images/icon.png" alt="Logo Barreira ._" width="128">
</p>

<h1 align="center">Barreira ._</h1>

<p align="center">Impede que arquivos <code>._</code> (AppleDouble do macOS) fiquem na pasta do projeto.</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=EstevamSouza.barreira-appledouble"><img alt="Visual Studio Marketplace" src="https://img.shields.io/badge/Marketplace-1.0.2-0078D4"></a>
  <a href="https://github.com/estevam5s/barreira-appledouble/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/estevam5s/barreira-appledouble/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="VS Code" src="https://img.shields.io/badge/VS%20Code-1.80.0%2B-2C2C32">
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-2C2C32">
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=EstevamSouza.barreira-appledouble">Marketplace</a> ·
  <a href="https://lojaextensoes.sysresearch.com.br/itens/EstevamSouza.barreira-appledouble">Encaixe</a> ·
  <a href="CHANGELOG.md">Mudanças</a> ·
  <a href="https://github.com/estevam5s/barreira-appledouble/issues">Problemas</a>
</p>

Impede que arquivos `._nome` (AppleDouble do macOS) fiquem na pasta do projeto, em disco interno ou
externo. O macOS cria esses arquivos sozinho ao salvar em discos que não guardam atributos estendidos
(exFAT, FAT32, pendrive, compartilhamento de rede). Eles sujam o Git, quebram builds (`._index.ts`),
aparecem na busca e no `rsync`.

## Índice

- [Em números](#em-números)
- [Instalação](#instalação)
- [O que faz](#o-que-faz)
- [Comandos](#comandos)
- [Configurações](#configurações)
- [Limite](#limite)
- [Como funciona](#como-funciona)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Problemas comuns](#problemas-comuns)
- [Perguntas frequentes](#perguntas-frequentes)
- [Desenvolvimento](#desenvolvimento)
- [Publicação e CI](#publicação-e-ci)
- [Outras extensões do autor](#outras-extensões-do-autor)
- [Problemas e sugestões](#problemas-e-sugestões)
- [Licença](#licença)

## Em números

| | |
|---|---|
| Comandos | 3 |
| Configurações | 7 |
| Bibliotecas de terceiros | nenhuma |
| Roda código no editor | sim |
| VS Code mínimo | 1.80.0 |
| Versão | 1.0.2 |

## Instalação

No VS Code, abra o painel de extensões (`Ctrl+Shift+X`), procure por **Barreira ._ (sem arquivos AppleDouble)** e clique em **Instalar**. Pelo terminal:

```bash
code --install-extension EstevamSouza.barreira-appledouble
```

Também dá para baixar o `.vsix` nas [releases](https://github.com/estevam5s/barreira-appledouble/releases) ou na [página da extensão na Encaixe](https://lojaextensoes.sysresearch.com.br/itens/EstevamSouza.barreira-appledouble) e usar **Instalar do VSIX** no menu do painel de extensões.

## O que faz

- **Vigia a pasta** e apaga cada `._` no instante em que aparece, inclusive o que o macOS grava ao salvar.
- **Recusa nomes com `._`** ao criar ou renomear pelo Explorer.
- **Varre ao abrir** a pasta e apaga os `._` que já existiam (pula `node_modules` e `.git/objects`).
- **Esconde** `**/._*` do Explorer e da busca da pasta.
- **Terminal limpo** no macOS: `COPYFILE_DISABLE=1` nos terminais do VS Code, para `cp`, `tar` e `zip` não criarem `._`.
- **Seguro**: só apaga arquivos que começam com a assinatura AppleDouble (`00 05 16 07`). Um arquivo seu com dados que por acaso comece com `._` é mantido e você recebe um aviso.

Na barra de status aparece o escudo com quantos arquivos foram apagados na sessão; clique para ver o registro.

## Comandos

- `Barreira ._: limpar a pasta agora`
- `Barreira ._: mostrar o registro`
- `Barreira ._: ligar ou desligar`

## Configurações

| Chave | Padrão | Para quê |
|---|---|---|
| `barreiraAppleDouble.ativo` | `true` | Liga a barreira |
| `barreiraAppleDouble.somenteDiscosExternos` | `false` | Só age em `/Volumes/...` |
| `barreiraAppleDouble.apagarSomenteAppleDouble` | `true` | Confere a assinatura antes de apagar |
| `barreiraAppleDouble.esconderNoExplorer` | `true` | `files.exclude` e `search.exclude` |
| `barreiraAppleDouble.terminalSemAppleDouble` | `true` | `COPYFILE_DISABLE=1` no terminal |
| `barreiraAppleDouble.limparAoAbrir` | `true` | Varredura inicial |
| `barreiraAppleDouble.ignorar` | `node_modules`, `.git/objects` | Pastas fora da varredura inicial |

## Limite

O macOS cria o `._` no mesmo instante em que grava o arquivo; nenhuma extensão consegue impedir o sistema
de escrevê-lo. A barreira apaga logo em seguida (cerca de 150 ms), então ele não chega a ficar na pasta.
Fora do VS Code (Finder, outros programas) vale o `dot_clean -m <pasta>` do próprio macOS.

## Como funciona

A extensão só liga quando é usada, e conversa com o editor pela API do VS Code.

```mermaid
flowchart LR
  A[Comando, atalho ou menu] --> B[src/extension.js]
  B --> C[API do VS Code]
  C --> D[Editor, avisos e painéis]
```

## Estrutura do repositório

```text
barreira-appledouble/
├── .github/               integração e publicação (1 arquivo)
├── images/                imagens (2 arquivos)
├── scripts/               conferência antes de publicar (1 arquivo)
├── src/                   código da extensão (1 arquivo)
├── CHANGELOG.md           o que mudou em cada versão
├── LICENSE                licença MIT
└── package.json           manifesto: nome, versão e o que a extensão oferece
```

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| O comando não aparece na paleta | Confira se o VS Code é 1.80.0 ou mais novo e recarregue a janela (**Developer: Reload Window**). |
| O comando dá erro | Abra **Ajuda, Alternar Ferramentas do Desenvolvedor**, aba Console, copie a mensagem e mande numa issue. |

## Perguntas frequentes

**Funciona no Cursor, Windsurf ou VSCodium?**

Esses editores usam outra loja. Baixe o `.vsix` nas [releases](https://github.com/estevam5s/barreira-appledouble/releases) e use **Instalar do VSIX**. Não é testada neles.

**Como atualizo?**

O VS Code atualiza sozinho. Para forçar, abra a extensão no painel e clique em **Atualizar**.

**Como removo?**

`code --uninstall-extension EstevamSouza.barreira-appledouble`

## Desenvolvimento

```bash
git clone https://github.com/estevam5s/barreira-appledouble.git
cd barreira-appledouble
node scripts/verificar.mjs   # confere arquivos, JSON, comandos e chaves esquecidas
npm run empacotar             # gera o .vsix
```

Para testar no editor, abra a pasta no VS Code e aperte `F5`, ou instale o `.vsix` gerado com `code --install-extension barreira-appledouble-1.0.2.vsix`.

## Publicação e CI

Cada envio para a `main` passa pelo [GitHub Actions](.github/workflows/ci.yml): confere a extensão e gera o pacote.

Uma tag de versão publica:

```bash
npm version patch            # sobe a versão e cria a tag
git push --follow-tags
```

Se a versão do `package.json` ainda não saiu, crie só a tag: `git tag v1.0.2 && git push origin v1.0.2`.

O fluxo envia o `.vsix` e o código para a [Encaixe](https://lojaextensoes.sysresearch.com.br), que publica no Visual Studio Marketplace, e cria a release aqui com o pacote anexado. O repositório não guarda senha: a loja confere a identidade que o próprio GitHub assina em cada execução e só aceita a extensão deste repositório. Antes de criar a tag, escreva a versão nova no [CHANGELOG.md](CHANGELOG.md).

## Outras extensões do autor

| Grupo | Extensões |
|---|---|
| Atalhos de código | [NestJS Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.nestjs-snippets-for-vscode) · [Fastify Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.fastify-snippets-for-vscode) · [Apollo Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.apollo-snippets) · [Ultimate Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.js-ultimate-snippets) · [CodeCraft C/C++ Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.codecraftcplusplussnippets) · [C and C++ Snippets](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.csnippetsforvscode) · [Emoji Programming Languages Badges](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.emoji-programming-languages-badges) |
| Temas e ícones | [The Best Themes for Programmers](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.the-best-themes-for-programmers) · [NestJS Full Color Theme](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.nestjs-codes-vscode-theme) · [Slick Icon Theme](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.slick-icon-theme) · [PyTrack Themes](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.pytrack-themes) |
| Python | [Python Project API](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.generate-python-project) · [Python Project Creator API Master](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.pp-ai-api) · [PyTrack para VS Code](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.pytrack) · [PyTrack Autocomplete](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.pytrack-autocomplete) |
| Pacotes | [Nest Essentials](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.nest-essentials) · [Pack Essentials](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.pack-extension-essentials) · [Node.js Full Pack](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.nodejs-full-pack) |
| Ferramentas | [Algorithm Complexity Analyzer Pro](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.algorithm-complexity-analyzer-pro) · [Emoji Commits](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.the-best-commited-for-vscode) · [TypeScript Docstrings](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.snippets-ts-docstrings) · [JavaScript Docstrings](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.snippets-js-docstrings) · [DataForge para VS Code](https://marketplace.visualstudio.com/items?itemName=EstevamSouza.dataforge-language) |

## Problemas e sugestões

Abra uma [issue](https://github.com/estevam5s/barreira-appledouble/issues) com a versão do VS Code, o que você fez e o que esperava ver. O que mudou em cada versão está no [CHANGELOG.md](CHANGELOG.md).

## Licença

[MIT](LICENSE).
