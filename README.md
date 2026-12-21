# Barreira ._

Impede que arquivos `._nome` (AppleDouble do macOS) fiquem na pasta do projeto, em disco interno ou
externo. O macOS cria esses arquivos sozinho ao salvar em discos que não guardam atributos estendidos
(exFAT, FAT32, pendrive, compartilhamento de rede). Eles sujam o Git, quebram builds (`._index.ts`),
aparecem na busca e no `rsync`.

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
