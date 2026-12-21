// Barreira ._: impede que arquivos AppleDouble (._nome) fiquem na pasta do projeto.
// O macOS grava esses arquivos sozinho em discos que não guardam atributos estendidos (exFAT, FAT32,
// SMB). Não dá para proibir o sistema de criá-los, então a extensão age em quatro frentes:
// 1) vigia a pasta e apaga cada ._ no instante em que aparece (inclusive ao salvar e ao criar arquivo);
// 2) recusa nomes que começam com ._ ao criar ou renomear pelo Explorer;
// 3) esconde ._ do Explorer, da busca e do vigia de arquivos;
// 4) define COPYFILE_DISABLE=1 nos terminais do VS Code no macOS.
const vscode = require("vscode");
const fs = require("fs");
const path = require("path");

const MAGICA = Buffer.from([0x00, 0x05, 0x16, 0x07]);
const GLOB = "**/._*";
let log, barra, vigias = [], apagados = 0;

const cfg = () => vscode.workspace.getConfiguration("barreiraAppleDouble");
const ehPontoSublinhado = (p) => path.basename(p).startsWith("._");
const hora = () => new Date().toLocaleTimeString("pt-BR");

function pastaValida(fsPath) {
  if (!cfg().get("somenteDiscosExternos")) return true;
  return process.platform === "darwin" ? fsPath.startsWith("/Volumes/") : true;
}

function ehAppleDouble(fsPath) {
  if (!cfg().get("apagarSomenteAppleDouble")) return true;
  try {
    const fd = fs.openSync(fsPath, "r");
    const b = Buffer.alloc(4);
    const n = fs.readSync(fd, b, 0, 4, 0);
    fs.closeSync(fd);
    return n === 4 && b.equals(MAGICA);
  } catch { return false; }
}

function apagar(uri, motivo) {
  const p = uri.fsPath;
  if (!ehPontoSublinhado(p) || !pastaValida(p)) return false;
  try {
    const st = fs.lstatSync(p);
    if (!st.isFile()) return false;
    if (!ehAppleDouble(p)) { log.appendLine(`[${hora()}] mantido (não é AppleDouble): ${p}`); return false; }
    fs.unlinkSync(p);
    apagados++;
    atualizarBarra();
    log.appendLine(`[${hora()}] apagado (${motivo}): ${p}`);
    return true;
  } catch (e) {
    if (e.code !== "ENOENT") log.appendLine(`[${hora()}] erro ao apagar ${p}: ${e.message}`);
    return false;
  }
}

function atualizarBarra() {
  if (!barra) return;
  const ativo = cfg().get("ativo");
  barra.text = ativo ? `$(shield) ._ ${apagados}` : "$(circle-slash) ._";
  barra.tooltip = ativo ? `Barreira ._ ligada: ${apagados} arquivo(s) AppleDouble apagado(s) nesta sessão. Clique para ver o registro.` : "Barreira ._ desligada.";
}

function ligarVigias(ctx) {
  vigias.forEach((v) => v.dispose());
  vigias = [];
  if (!cfg().get("ativo")) return;
  for (const pasta of vscode.workspace.workspaceFolders ?? []) {
    if (!pastaValida(pasta.uri.fsPath)) continue;
    const w = vscode.workspace.createFileSystemWatcher(new vscode.RelativePattern(pasta, GLOB), false, true, true);
    // espera um instante: o macOS grava o ._ logo depois do arquivo principal
    w.onDidCreate((uri) => setTimeout(() => apagar(uri, "criado"), 150));
    vigias.push(w);
    ctx.subscriptions.push(w);
  }
}

async function varrer(manual) {
  let total = 0;
  const ignorar = cfg().get("ignorar") ?? [];
  const excluir = ignorar.length ? `{${ignorar.join(",")}}` : undefined;
  for (const pasta of vscode.workspace.workspaceFolders ?? []) {
    if (!pastaValida(pasta.uri.fsPath)) continue;
    const achados = await vscode.workspace.findFiles(new vscode.RelativePattern(pasta, GLOB), excluir, 100000);
    for (const uri of achados) if (apagar(uri, manual ? "limpeza manual" : "varredura ao abrir")) total++;
  }
  return total;
}

async function esconder() {
  if (!cfg().get("esconderNoExplorer") || !vscode.workspace.workspaceFolders?.length) return;
  for (const chave of ["files.exclude", "search.exclude", "files.watcherExclude"]) {
    const c = vscode.workspace.getConfiguration();
    const atual = c.inspect(chave)?.workspaceValue ?? {};
    // files.watcherExclude não pode esconder ._ do nosso próprio vigia: só exclude e search
    if (chave === "files.watcherExclude") continue;
    if (atual[GLOB] === true) continue;
    await c.update(chave, { ...atual, [GLOB]: true }, vscode.ConfigurationTarget.Workspace);
  }
}

function terminal(ctx) {
  const env = ctx.environmentVariableCollection;
  if (process.platform === "darwin" && cfg().get("terminalSemAppleDouble") && cfg().get("ativo")) {
    env.replace("COPYFILE_DISABLE", "1");
    env.description = "Barreira ._: COPYFILE_DISABLE=1 para cp, tar e zip não criarem arquivos ._";
  } else env.clear();
}

function activate(ctx) {
  log = vscode.window.createOutputChannel("Barreira ._");
  barra = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 10);
  barra.command = "barreiraAppleDouble.mostrarRegistro";
  barra.show();
  ctx.subscriptions.push(log, barra);
  atualizarBarra();

  // criar ou renomear pelo Explorer com nome ._: desfaz na hora e avisa
  ctx.subscriptions.push(
    vscode.workspace.onDidCreateFiles((e) => {
      if (!cfg().get("ativo")) return;
      for (const uri of e.files) if (ehPontoSublinhado(uri.fsPath) && pastaValida(uri.fsPath)) recusar(uri, "criar");
    }),
    vscode.workspace.onDidRenameFiles((e) => {
      if (!cfg().get("ativo")) return;
      for (const { newUri } of e.files) if (ehPontoSublinhado(newUri.fsPath) && pastaValida(newUri.fsPath)) recusar(newUri, "renomear");
    }),
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (!cfg().get("ativo") || doc.uri.scheme !== "file") return;
      const irmao = vscode.Uri.file(path.join(path.dirname(doc.uri.fsPath), "._" + path.basename(doc.uri.fsPath)));
      setTimeout(() => apagar(irmao, "ao salvar"), 300);
    }),
    vscode.workspace.onDidChangeWorkspaceFolders(() => { ligarVigias(ctx); esconder(); }),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (!e.affectsConfiguration("barreiraAppleDouble")) return;
      ligarVigias(ctx); terminal(ctx); atualizarBarra(); esconder();
    }),
    vscode.commands.registerCommand("barreiraAppleDouble.limparAgora", async () => {
      const n = await varrer(true);
      vscode.window.showInformationMessage(n ? `Barreira ._: ${n} arquivo(s) ._ apagado(s).` : "Barreira ._: nenhum arquivo ._ na pasta.");
    }),
    vscode.commands.registerCommand("barreiraAppleDouble.mostrarRegistro", () => log.show()),
    vscode.commands.registerCommand("barreiraAppleDouble.alternar", async () => {
      await cfg().update("ativo", !cfg().get("ativo"), vscode.ConfigurationTarget.Global);
    }),
  );

  ligarVigias(ctx);
  terminal(ctx);
  esconder();
  if (cfg().get("ativo") && cfg().get("limparAoAbrir")) varrer(false).then((n) => n && log.appendLine(`[${hora()}] varredura inicial: ${n} apagado(s)`));
}

async function recusar(uri, acao) {
  const p = uri.fsPath;
  let vazio = false;
  try { const st = fs.statSync(p); vazio = st.isFile() && st.size === 0; } catch { return; }
  // arquivo criado à mão pelo Explorer: vem vazio, pode apagar sem perder nada
  if (vazio || ehAppleDouble(p)) {
    try { fs.unlinkSync(p); apagados++; atualizarBarra(); } catch {}
    log.appendLine(`[${hora()}] recusado ao ${acao}: ${p}`);
    vscode.window.showWarningMessage(`Barreira ._: nomes que começam com "._" não são permitidos nesta pasta (${path.basename(p)}).`);
  } else {
    vscode.window.showWarningMessage(`Barreira ._: "${path.basename(p)}" começa com "._" e tem conteúdo. Renomeie: a barreira não apaga arquivo com dados seus.`);
  }
}

function deactivate() { vigias.forEach((v) => v.dispose()); }

module.exports = { activate, deactivate };
