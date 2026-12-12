// FitWeek - versão web
// No projeto original os dados ficavam num MySQL. Aqui eles ficam no
// localStorage do navegador, com os mesmos exercícios e usuários de teste
// do BancoDados.sql.

const CHAVE_DADOS = "fitweek-dados";
const CHAVE_SESSAO = "fitweek-usuario";

const INTENSIDADES = ["Fácil", "Iniciante", "Moderado", "Avançado", "Difícil"];

function dadosIniciais() {
  const exercicios = [
    ["Caminhada", "Fácil", 1, 3.5],
    ["Corrida", "Moderado", 3, 7.0],
    ["Natação", "Difícil", 5, 10.0],
    ["Yoga", "Fácil", 1, 2.5],
    ["Musculação", "Moderado", 3, 5.0],
    ["Boxe", "Difícil", 5, 12.0],
    ["Escalada", "Difícil", 5, 11.0],
    ["HIIT", "Difícil", 5, 15.0],
    ["Crossfit", "Difícil", 5, 12.0],
    ["Pilates", "Fácil", 1, 3.0],
    ["Tai Chi", "Iniciante", 2, 3.0],
    ["Dança Zumba", "Moderado", 3, 6.0],
    ["Basquete", "Moderado", 3, 6.5],
    ["Futebol", "Avançado", 4, 7.0],
    ["Saltar Corda", "Avançado", 4, 10.0],
    ["Corrida em ladeira", "Difícil", 5, 15.0],
    ["Remo", "Difícil", 5, 12.0],
    ["Ciclismo em terreno acidentado", "Difícil", 5, 14.0],
    ["HIIT com pesos", "Difícil", 5, 16.0],
  ].map(([exercicio, intensidade, fatorIntensidade, met], i) => ({
    id: i + 1, exercicio, intensidade, fatorIntensidade, met,
  }));

  const usuarios = [
    ["Carlos", "carlos@email.com", "senhacarlos", 1.76, 38, 65.7, null, "M", false],
    ["Maria", "maria@email.com", "maria123", 1.62, 28, 54.2, null, "F", false],
    ["Roberto", "roberto@email.com", "roberto34", 1.72, 43, 72.2, null, "M", false],
    ["Usuario", "usuario", "usuario", 1.72, 43, 72.2, null, "M", false],
    ["Admin", "admin", "admin", 1.72, 43, 72.2, 5, "M", true],
  ].map(([nome, email, senha, altura, idade, peso, frequencia, genero, admin], i) => ({
    id: i + 1, nome, email, senha, altura, idade, peso, frequencia, genero, admin,
    exercicioId: null,
  }));

  return { exercicios, usuarios };
}

let dados = carregarDados();

function carregarDados() {
  try {
    const salvo = localStorage.getItem(CHAVE_DADOS);
    if (salvo) return JSON.parse(salvo);
  } catch (e) {
    // dados corrompidos ou localStorage bloqueado: começa do zero
  }
  return dadosIniciais();
}

function salvarDados() {
  try {
    localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
  } catch (e) {
    // sem localStorage os dados só duram até fechar a página
  }
}

function proximoId(lista) {
  return lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1;
}

function buscarUsuario(id) {
  return dados.usuarios.find((u) => u.id === id);
}

function buscarExercicio(id) {
  return dados.exercicios.find((e) => e.id === id);
}

// ---------- sessão ----------

function usuarioLogado() {
  let id = null;
  try {
    id = Number(sessionStorage.getItem(CHAVE_SESSAO));
  } catch (e) {}
  return id ? buscarUsuario(id) : null;
}

function entrar(usuario) {
  try {
    sessionStorage.setItem(CHAVE_SESSAO, usuario.id);
  } catch (e) {}
}

function sair() {
  try {
    sessionStorage.removeItem(CHAVE_SESSAO);
  } catch (e) {}
  telaLogin();
}

// ---------- cálculos (mesma lógica do Usuario.java, com os bugs corrigidos) ----------

function calcularIMC(u) {
  const imc = u.peso / (u.altura * u.altura);
  let faixa;
  if (imc < 18.5) faixa = "Abaixo do peso";
  else if (imc < 25) faixa = "Peso normal";
  else if (imc < 30) faixa = "Sobrepeso";
  else if (imc < 35) faixa = "Obesidade grau 1";
  else if (imc < 40) faixa = "Obesidade grau 2";
  else faixa = "Obesidade grau 3";
  return numero(imc, 1) + " (" + faixa + ")";
}

// Harris-Benedict. A fórmula usa a altura em centímetros; no Java ela
// recebia a altura em metros e o resultado saía bem abaixo do certo.
function calcularGastoCaloricoBasal(u) {
  const alturaCm = u.altura * 100;
  let gasto;
  if (u.genero === "M") {
    gasto = 66.5 + 13.75 * u.peso + 5.003 * alturaCm - 6.755 * u.idade;
  } else {
    gasto = 655.1 + 9.563 * u.peso + 1.85 * alturaCm - 4.676 * u.idade;
  }
  return numero(gasto, 0) + " kcal por dia";
}

function minutosRecomendados(u) {
  if (u.idade < 18) return 60;
  if (u.idade < 64) return 150;
  return 120;
}

function calcularTempoExercicio(u) {
  if (!u.frequencia) return null;
  return Math.round(minutosRecomendados(u) / u.frequencia);
}

// ---------- utilitários de tela ----------

const app = document.getElementById("app");

function esc(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function numero(valor, casas) {
  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function lerNumero(texto) {
  return Number(String(texto).replace(",", "."));
}

function mostrar(html, largo = false) {
  app.className = largo ? "largo" : "";
  app.innerHTML = html;
  const primeiro = app.querySelector("input");
  if (primeiro) primeiro.focus();
}

function mensagem(texto, tipo = "erro") {
  const antiga = app.querySelector(".msg");
  if (antiga) antiga.remove();
  const p = document.createElement("p");
  p.className = "msg " + tipo;
  p.textContent = texto;
  const form = app.querySelector("form");
  (form || app).appendChild(p);
}

function nomeExercicio(id) {
  const e = buscarExercicio(id);
  return e ? e.exercicio + " (" + e.intensidade + ")" : "";
}

function opcoesExercicios(selecionado, incluirNenhum) {
  let html = incluirNenhum ? '<option value="">Nenhum</option>' : "";
  for (const e of dados.exercicios) {
    html += `<option value="${e.id}" ${e.id === selecionado ? "selected" : ""}>${esc(nomeExercicio(e.id))}</option>`;
  }
  return html;
}

function opcoesFrequencia(selecionada, inicio) {
  let html = "";
  for (let i = inicio; i <= 7; i++) {
    html += `<option ${i === selecionada ? "selected" : ""}>${i}</option>`;
  }
  return html;
}

// Campos de cadastro usados no cadastro, no "alterar dados" e no painel do admin
function camposPessoais(u = {}, pedirSenha = true) {
  return `
    <label for="nome">Nome</label>
    <input id="nome" name="nome" value="${esc(u.nome)}" required>

    <label for="email">Email</label>
    <input id="email" name="email" value="${esc(u.email)}" required>

    ${pedirSenha ? `
    <div class="linha">
      <div>
        <label for="senha">Senha</label>
        <input id="senha" name="senha" type="password" required>
      </div>
      <div>
        <label for="senha2">Confirmar senha</label>
        <input id="senha2" name="senha2" type="password" required>
      </div>
    </div>` : ""}

    <div class="linha">
      <div>
        <label for="altura">Altura (metros)</label>
        <input id="altura" name="altura" inputmode="decimal" placeholder="1,75" value="${u.altura ? numero(u.altura, 2) : ""}" required>
      </div>
      <div>
        <label for="peso">Peso (quilos)</label>
        <input id="peso" name="peso" inputmode="decimal" value="${u.peso ? numero(u.peso, 1) : ""}" required>
      </div>
    </div>

    <div class="linha">
      <div>
        <label for="idade">Idade (anos)</label>
        <input id="idade" name="idade" inputmode="numeric" value="${u.idade ?? ""}" required>
      </div>
      <div>
        <label for="genero">Gênero</label>
        <select id="genero" name="genero">
          <option value="M" ${u.genero === "M" ? "selected" : ""}>M</option>
          <option value="F" ${u.genero === "F" ? "selected" : ""}>F</option>
        </select>
      </div>
    </div>`;
}

// Valida os campos de camposPessoais. Devolve o objeto ou mostra o erro e devolve null.
function lerCamposPessoais(form, idAtual, pedirSenha = true) {
  const f = form.elements;
  const u = {
    nome: f.nome.value.trim(),
    email: f.email.value.trim(),
    altura: lerNumero(f.altura.value),
    peso: lerNumero(f.peso.value),
    idade: lerNumero(f.idade.value),
    genero: f.genero.value,
  };

  if (!u.nome || !u.email) return mensagem("Preencha o nome e o email."), null;
  if (dados.usuarios.some((x) => x.email.toLowerCase() === u.email.toLowerCase() && x.id !== idAtual)) {
    return mensagem("Já existe um usuário com esse email."), null;
  }
  if (!(u.altura > 0.5 && u.altura < 2.6)) return mensagem("Digite a altura em metros, por exemplo 1,75."), null;
  if (!(u.peso > 20 && u.peso < 400)) return mensagem("Digite um peso válido em quilos."), null;
  if (!(Number.isInteger(u.idade) && u.idade > 0 && u.idade < 120)) return mensagem("Digite uma idade válida."), null;

  if (pedirSenha) {
    if (!f.senha.value) return mensagem("Digite uma senha."), null;
    if (f.senha.value !== f.senha2.value) return mensagem("As senhas não coincidem. Tente novamente."), null;
    u.senha = f.senha.value;
  }
  return u;
}

// ---------- login e cadastro ----------

function telaLogin() {
  mostrar(`
    <h1>FitWeek</h1>
    <h2>Entrar</h2>
    <form id="form-login">
      <label for="email">Email</label>
      <input id="email" name="email" autocomplete="username">

      <label for="senha">Senha</label>
      <input id="senha" name="senha" type="password" autocomplete="current-password">

      <button type="submit" class="principal">Login</button>
      <button type="button" id="btn-cadastro">Se cadastrar</button>
    </form>

    <div class="dica">
      Para testar, use <code>carlos@email.com</code> / <code>senhacarlos</code>
      ou entre como administrador com <code>admin</code> / <code>admin</code>.
      <br>
      <button class="link" id="btn-restaurar">Restaurar dados de exemplo</button>
    </div>
  `);

  document.getElementById("form-login").onsubmit = (ev) => {
    ev.preventDefault();
    const email = ev.target.email.value.trim();
    const senha = ev.target.senha.value;
    const usuario = dados.usuarios.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.senha === senha
    );
    if (!usuario) return mensagem("Email ou senha incorretos.");
    entrar(usuario);
    abrirInicio();
  };

  document.getElementById("btn-cadastro").onclick = telaCadastro;

  document.getElementById("btn-restaurar").onclick = () => {
    if (!confirm("Isso apaga todas as alterações feitas neste navegador. Continuar?")) return;
    dados = dadosIniciais();
    salvarDados();
    mensagem("Dados de exemplo restaurados.", "ok");
  };
}

function telaCadastro() {
  mostrar(`
    <h1>FitWeek</h1>
    <h2>Cadastro</h2>
    <form id="form-cadastro">
      ${camposPessoais()}
      <p class="obs">Não use uma senha real: este é um projeto de estudo e a senha fica salva no navegador.</p>
      <div class="botoes">
        <button type="button" id="btn-voltar">Voltar</button>
        <button type="submit" class="principal">Cadastrar</button>
      </div>
    </form>
  `);

  document.getElementById("btn-voltar").onclick = telaLogin;
  document.getElementById("form-cadastro").onsubmit = (ev) => {
    ev.preventDefault();
    const novo = lerCamposPessoais(ev.target, null);
    if (!novo) return;
    Object.assign(novo, {
      id: proximoId(dados.usuarios),
      frequencia: null,
      exercicioId: null,
      admin: false,
    });
    dados.usuarios.push(novo);
    salvarDados();
    telaLogin();
    mensagem("Cadastro realizado com sucesso. Agora é só entrar.", "ok");
  };
}

function abrirInicio() {
  const u = usuarioLogado();
  if (!u) return telaLogin();
  if (u.admin) telaAdmin("usuarios");
  else telaMenu();
}

// ---------- área do usuário ----------

function telaMenu() {
  const u = usuarioLogado();
  if (!u) return telaLogin();

  mostrar(`
    <h1>FitWeek</h1>
    <h2>Olá, ${esc(u.nome)}</h2>
    <div class="menu">
      <button id="m-dados">Exibir dados</button>
      <button id="m-exercicio">Selecionar um exercício</button>
      <button id="m-alterar">Alterar dados</button>
      <button id="m-deletar" class="perigo">Deletar conta</button>
      <button id="m-sair">Sair</button>
    </div>
  `);

  document.getElementById("m-dados").onclick = telaDados;
  document.getElementById("m-exercicio").onclick = telaExercicio;
  document.getElementById("m-alterar").onclick = telaAlterarDados;
  document.getElementById("m-sair").onclick = sair;
  document.getElementById("m-deletar").onclick = () => {
    if (!confirm("Tem certeza que deseja deletar a conta?")) return;
    dados.usuarios = dados.usuarios.filter((x) => x.id !== u.id);
    salvarDados();
    sair();
    mensagem("Conta deletada com sucesso.", "ok");
  };
}

function telaDados() {
  const u = usuarioLogado();
  if (!u) return telaLogin();

  let exercicio;
  if (u.exercicioId && buscarExercicio(u.exercicioId)) {
    const tempo = calcularTempoExercicio(u);
    exercicio = `
      <p><b>Frequência:</b> ${u.frequencia} vezes por semana</p>
      <p><b>Exercício atual:</b> ${esc(nomeExercicio(u.exercicioId))}</p>
      <p><b>Tempo de exercício:</b> ${tempo === null ? "escolha a frequência semanal" : tempo + " minutos por dia"}</p>`;
  } else {
    exercicio = `<p><b>Você não está fazendo nenhum exercício no momento.</b></p>`;
  }

  mostrar(`
    <h1>FitWeek</h1>
    <h2>Seus dados</h2>
    <div class="dados">
      <p><b>Nome:</b> ${esc(u.nome)}</p>
      <p><b>IMC:</b> ${calcularIMC(u)}</p>
      <p><b>Gasto calórico basal:</b> ${calcularGastoCaloricoBasal(u)}</p>
      <p><b>Tempo de atividade recomendada:</b> ${minutosRecomendados(u)} minutos por semana</p>
      ${exercicio}
    </div>
    <button id="btn-voltar">Voltar</button>
  `);
  document.getElementById("btn-voltar").onclick = telaMenu;
}

function telaExercicio() {
  const u = usuarioLogado();
  if (!u) return telaLogin();

  mostrar(`
    <h1>FitWeek</h1>
    <h2>Selecionar exercício</h2>
    <form id="form-exercicio">
      <label for="exercicio">Escolha um exercício</label>
      <select id="exercicio" name="exercicio">${opcoesExercicios(u.exercicioId, false)}</select>

      <label for="frequencia">Quantas vezes por semana?</label>
      <select id="frequencia" name="frequencia">${opcoesFrequencia(u.frequencia || 3, 1)}</select>

      <div class="botoes">
        <button type="button" id="btn-voltar">Voltar</button>
        <button type="submit" class="principal">Selecionar</button>
      </div>
    </form>
  `);

  document.getElementById("btn-voltar").onclick = telaMenu;
  document.getElementById("form-exercicio").onsubmit = (ev) => {
    ev.preventDefault();
    u.exercicioId = Number(ev.target.exercicio.value);
    u.frequencia = Number(ev.target.frequencia.value);
    salvarDados();
    mensagem("Exercício selecionado com sucesso.", "ok");
  };
}

function telaAlterarDados() {
  const u = usuarioLogado();
  if (!u) return telaLogin();

  mostrar(`
    <h1>FitWeek</h1>
    <h2>Alterar dados</h2>
    <form id="form-alterar">
      ${camposPessoais(u, false)}
      <label for="nova-senha">Nova senha (deixe em branco para manter)</label>
      <input id="nova-senha" name="novaSenha" type="password">
      <div class="botoes">
        <button type="button" id="btn-voltar">Voltar</button>
        <button type="submit" class="principal">Salvar</button>
      </div>
    </form>
  `);

  document.getElementById("btn-voltar").onclick = telaMenu;
  document.getElementById("form-alterar").onsubmit = (ev) => {
    ev.preventDefault();
    const novos = lerCamposPessoais(ev.target, u.id, false);
    if (!novos) return;
    Object.assign(u, novos);
    if (ev.target.novaSenha.value) u.senha = ev.target.novaSenha.value;
    salvarDados();
    mensagem("Dados alterados com sucesso.", "ok");
  };
}

// ---------- painel do administrador ----------

function telaAdmin(aba) {
  const admin = usuarioLogado();
  if (!admin || !admin.admin) return telaLogin();

  const abas = [
    ["usuarios", "Usuários"],
    ["exercicios", "Exercícios"],
    ["novo-usuario", "Cadastrar usuário"],
  ];

  let conteudo = "";
  if (aba === "usuarios") conteudo = tabelaUsuarios();
  if (aba === "exercicios") conteudo = tabelaExercicios();
  if (aba === "novo-usuario") conteudo = formUsuarioAdmin(null);

  mostrar(`
    <div class="topo">
      <h1 class="admin">FitWeek : ADMIN</h1>
      <button id="btn-sair">Sair</button>
    </div>
    <div class="abas">
      ${abas.map(([id, nome]) => `<button data-aba="${id}" class="${id === aba ? "ativa" : ""}">${nome}</button>`).join("")}
    </div>
    ${conteudo}
  `, true);

  document.getElementById("btn-sair").onclick = sair;
  app.querySelectorAll("[data-aba]").forEach((b) => {
    b.onclick = () => telaAdmin(b.dataset.aba);
  });

  if (aba === "usuarios") ligarTabelaUsuarios();
  if (aba === "exercicios") ligarTabelaExercicios();
  if (aba === "novo-usuario") ligarFormUsuarioAdmin(null);
}

function tabelaUsuarios() {
  const linhas = dados.usuarios.map((u) => `
    <tr>
      <td>${u.id}</td>
      <td>${esc(u.nome)}</td>
      <td>${esc(u.email)}</td>
      <td>${numero(u.altura, 2)}</td>
      <td>${u.idade}</td>
      <td>${numero(u.peso, 1)}</td>
      <td>${u.genero}</td>
      <td>${u.frequencia ?? ""}</td>
      <td>${esc(nomeExercicio(u.exercicioId))}</td>
      <td>${u.admin ? "Sim" : "Não"}</td>
      <td>
        <button data-editar="${u.id}">Alterar</button>
        <button data-deletar="${u.id}" class="perigo">Deletar</button>
      </td>
    </tr>`).join("");

  return `
    <div class="tabela">
      <table>
        <tr>
          <th>ID</th><th>Nome</th><th>Email</th><th>Altura</th><th>Idade</th><th>Peso</th>
          <th>Gênero</th><th>Freq.</th><th>Exercício</th><th>Admin</th><th></th>
        </tr>
        ${linhas}
      </table>
    </div>`;
}

function ligarTabelaUsuarios() {
  app.querySelectorAll("[data-editar]").forEach((b) => {
    b.onclick = () => telaEditarUsuario(Number(b.dataset.editar));
  });
  app.querySelectorAll("[data-deletar]").forEach((b) => {
    b.onclick = () => {
      const id = Number(b.dataset.deletar);
      if (id === usuarioLogado().id) return alert("Você não pode deletar o próprio usuário.");
      const alvo = buscarUsuario(id);
      if (!confirm(`Deletar o usuário ${alvo.nome} (ID ${id})?`)) return;
      dados.usuarios = dados.usuarios.filter((u) => u.id !== id);
      salvarDados();
      telaAdmin("usuarios");
    };
  });
}

// Formulário do admin: cadastra (u = null) ou altera um usuário
function formUsuarioAdmin(u) {
  return `
    <form id="form-usuario" style="max-width: 440px">
      ${u ? `<p class="obs">Alterando o usuário de ID ${u.id}.</p>` : ""}
      ${camposPessoais(u || {}, !u)}
      ${u ? `
      <label for="nova-senha">Nova senha (deixe em branco para manter)</label>
      <input id="nova-senha" name="novaSenha" type="password">` : ""}

      <div class="linha">
        <div>
          <label for="frequencia">Frequência semanal</label>
          <select id="frequencia" name="frequencia">${opcoesFrequencia(u ? u.frequencia || 0 : 0, 0)}</select>
        </div>
        <div>
          <label for="admin">Administrador</label>
          <select id="admin" name="admin">
            <option value="N">Não</option>
            <option value="S" ${u && u.admin ? "selected" : ""}>Sim</option>
          </select>
        </div>
      </div>

      <label for="exercicio">Exercício do usuário</label>
      <select id="exercicio" name="exercicio">${opcoesExercicios(u ? u.exercicioId : null, true)}</select>

      <div class="botoes">
        ${u ? '<button type="button" id="btn-voltar">Voltar</button>' : ""}
        <button type="submit" class="principal">${u ? "Salvar" : "Cadastrar"}</button>
      </div>
    </form>`;
}

function ligarFormUsuarioAdmin(u) {
  const voltar = document.getElementById("btn-voltar");
  if (voltar) voltar.onclick = () => telaAdmin("usuarios");

  document.getElementById("form-usuario").onsubmit = (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const novos = lerCamposPessoais(f, u ? u.id : null, !u);
    if (!novos) return;

    novos.frequencia = Number(f.frequencia.value) || null;
    novos.exercicioId = f.exercicio.value ? Number(f.exercicio.value) : null;
    novos.admin = f.admin.value === "S";

    if (u) {
      if (u.id === usuarioLogado().id && !novos.admin) {
        return mensagem("Você não pode tirar o acesso de administrador de você mesmo.");
      }
      Object.assign(u, novos);
      if (f.novaSenha.value) u.senha = f.novaSenha.value;
      salvarDados();
      telaAdmin("usuarios");
    } else {
      novos.id = proximoId(dados.usuarios);
      dados.usuarios.push(novos);
      salvarDados();
      telaAdmin("novo-usuario");
      mensagem(`Usuário ${novos.nome} cadastrado com o ID ${novos.id}.`, "ok");
    }
  };
}

function telaEditarUsuario(id) {
  const u = buscarUsuario(id);
  telaAdmin("usuarios");
  app.querySelector(".tabela").outerHTML = formUsuarioAdmin(u);
  ligarFormUsuarioAdmin(u);
}

function tabelaExercicios() {
  const linhas = dados.exercicios.map((e) => `
    <tr>
      <td>${e.id}</td>
      <td>${esc(e.exercicio)}</td>
      <td>${esc(e.intensidade)}</td>
      <td>${e.fatorIntensidade}</td>
      <td>${numero(e.met, 1)}</td>
      <td><button data-editar-ex="${e.id}">Alterar</button></td>
    </tr>`).join("");

  return `
    <div class="tabela">
      <table>
        <tr><th>ID</th><th>Exercício</th><th>Intensidade</th><th>Fator</th><th>MET</th><th></th></tr>
        ${linhas}
      </table>
    </div>
    <button id="btn-novo-ex" style="width:auto; padding:8px 16px">Cadastrar exercício</button>`;
}

function ligarTabelaExercicios() {
  app.querySelectorAll("[data-editar-ex]").forEach((b) => {
    b.onclick = () => telaExercicioAdmin(buscarExercicio(Number(b.dataset.editarEx)));
  });
  document.getElementById("btn-novo-ex").onclick = () => telaExercicioAdmin(null);
}

function telaExercicioAdmin(e) {
  telaAdmin("exercicios");
  const opcoes = INTENSIDADES.map((nome, i) =>
    `<option value="${i + 1}" ${e && e.fatorIntensidade === i + 1 ? "selected" : ""}>${i + 1} - ${nome}</option>`
  ).join("");

  app.querySelector(".tabela").remove();
  document.getElementById("btn-novo-ex").outerHTML = `
    <form id="form-ex" style="max-width: 440px">
      ${e ? `<p class="obs">Alterando o exercício de ID ${e.id}.</p>` : ""}
      <label for="nome-ex">Nome do exercício</label>
      <input id="nome-ex" name="exercicio" value="${esc(e ? e.exercicio : "")}" maxlength="50">

      <div class="linha">
        <div>
          <label for="intensidade">Intensidade</label>
          <select id="intensidade" name="fator">${opcoes}</select>
        </div>
        <div>
          <label for="met">MET</label>
          <input id="met" name="met" inputmode="decimal" value="${e ? numero(e.met, 1) : ""}">
        </div>
      </div>

      <div class="botoes">
        <button type="button" id="btn-voltar">Voltar</button>
        <button type="submit" class="principal">${e ? "Salvar" : "Cadastrar"}</button>
      </div>
    </form>`;

  document.getElementById("nome-ex").focus();
  document.getElementById("btn-voltar").onclick = () => telaAdmin("exercicios");
  document.getElementById("form-ex").onsubmit = (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const nome = f.exercicio.value.trim();
    const met = lerNumero(f.met.value);
    const fator = Number(f.fator.value);
    if (!nome) return mensagem("Digite o nome do exercício.");
    if (!(met > 0 && met < 100)) return mensagem("Digite um valor de MET válido, por exemplo 7,0.");

    const valores = { exercicio: nome, fatorIntensidade: fator, intensidade: INTENSIDADES[fator - 1], met };
    if (e) Object.assign(e, valores);
    else dados.exercicios.push({ id: proximoId(dados.exercicios), ...valores });
    salvarDados();
    telaAdmin("exercicios");
  };
}

abrirInicio();
