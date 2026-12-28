
"use strict";

const WORKER_URL = "https://lcxeet-video-ai.lucianorazer2k22.workers.dev";

const form = document.getElementById("videoForm");
const statusBox = document.getElementById("status");

const temaInput = document.getElementById("tema");
const duracaoInput = document.getElementById("duracao");
const formatoInput = document.getElementById("formato");
const vozInput = document.getElementById("voz");
const estiloInput = document.getElementById("estilo");

let audioUrl = null;

function mostrarStatus(mensagem) {
  statusBox.style.display = "block";
  statusBox.style.whiteSpace = "pre-wrap";
  statusBox.textContent = mensagem;
}

function salvarProjeto(projeto) {
  const projetos = JSON.parse(
    localStorage.getItem("lcxeet_projetos") || "[]"
  );

  const indice = projetos.findIndex(
    item => item.id === projeto.id
  );

  if (indice >= 0) {
    projetos[indice] = projeto;
  } else {
    projetos.unshift(projeto);
  }

  localStorage.setItem(
    "lcxeet_projetos",
    JSON.stringify(projetos)
  );
}

function criarPainelNarracao(projeto) {
  const painelAntigo = document.getElementById("painelNarracao");

  if (painelAntigo) {
    painelAntigo.remove();
  }

  const painel = document.createElement("section");
  painel.id = "painelNarracao";

  painel.style.marginTop = "24px";
  painel.style.padding = "18px";
  painel.style.border = "1px solid #444";
  painel.style.borderRadius = "12px";
  painel.style.background = "#151515";
  painel.style.color = "#fff";

  const titulo = document.createElement("h3");
  titulo.textContent = "GERAR NARRAÇÃO COM IA";

  const explicacao = document.createElement("p");
  explicacao.textContent =
    "Cole abaixo somente o texto que será falado pelo narrador. " +
    "Retire títulos, instruções visuais e descrições das cenas.";

  const campo = document.createElement("textarea");
  campo.id = "textoNarracao";
  campo.placeholder = "Cole aqui o texto da narração...";
  campo.rows = 9;
  campo.style.width = "100%";
  campo.style.boxSizing = "border-box";
  campo.style.padding = "12px";
  campo.style.marginTop = "10px";
  campo.style.borderRadius = "8px";
  campo.style.background = "#222";
  campo.style.color = "#fff";
  campo.style.border = "1px solid #555";
  campo.style.fontSize = "15px";

  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "GERAR NARRAÇÃO";

  botao.style.width = "100%";
  botao.style.padding = "14px";
  botao.style.marginTop = "12px";
  botao.style.border = "0";
  botao.style.borderRadius = "8px";
  botao.style.background = "#e0a000";
  botao.style.color = "#111";
  botao.style.fontWeight = "bold";
  botao.style.cursor = "pointer";

  const resultado = document.createElement("div");
  resultado.id = "resultadoNarracao";
  resultado.style.marginTop = "16px";

  botao.addEventListener("click", async function() {
    const texto = campo.value.trim();

    if (!texto) {
      resultado.textContent =
        "Cole o texto da narração antes de continuar.";
      return;
    }

    if (texto.length > 12000) {
      resultado.textContent =
        "O texto ultrapassou o limite de 12.000 caracteres.";
      return;
    }

    botao.disabled = true;
    botao.textContent = "GERANDO ÁUDIO...";

    resultado.textContent =
      "A inteligência artificial está preparando sua voz. Aguarde.";

    try {
      const resposta = await fetch(
        WORKER_URL + "/api/narracao",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ texto })
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok || !dados.success) {
        throw new Error(
          dados.details ||
          dados.error ||
          "Não foi possível gerar o áudio."
        );
      }

      if (!dados.audioBase64) {
        throw new Error("A IA não retornou o áudio.");
      }

      const bytes = Uint8Array.from(
        atob(dados.audioBase64),
        caractere => caractere.charCodeAt(0)
      );

      const arquivo = new Blob(
        [bytes],
        { type: dados.mimeType || "audio/wav" }
      );

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      audioUrl = URL.createObjectURL(arquivo);

      resultado.innerHTML = "";

      const sucesso = document.createElement("p");
      sucesso.textContent = "NARRAÇÃO GERADA COM SUCESSO!";
      sucesso.style.color = "#32d583";
      sucesso.style.fontWeight = "bold";

      const player = document.createElement("audio");
      player.controls = true;
      player.src = audioUrl;
      player.style.width = "100%";

      const baixar = document.createElement("a");
      baixar.href = audioUrl;
      baixar.download = "narracao-lcxeet.wav";
      baixar.textContent = "BAIXAR NARRAÇÃO WAV";
      baixar.style.display = "block";
      baixar.style.textAlign = "center";
      baixar.style.padding = "13px";
      baixar.style.marginTop = "12px";
      baixar.style.borderRadius = "8px";
      baixar.style.background = "#16834a";
      baixar.style.color = "#fff";
      baixar.style.textDecoration = "none";
      baixar.style.fontWeight = "bold";

      resultado.appendChild(sucesso);
      resultado.appendChild(player);
      resultado.appendChild(baixar);

      projeto.narracaoTexto = texto;
      projeto.narracaoGerada = true;
      projeto.status = "narracao_gerada";
      projeto.atualizadoEm = new Date().toISOString();

      salvarProjeto(projeto);

    } catch (erro) {
      console.error("Erro na narração:", erro);

      resultado.textContent =
        "ERRO AO GERAR NARRAÇÃO:\n\n" + erro.message;

    } finally {
      botao.disabled = false;
      botao.textContent = "GERAR NARRAÇÃO";
    }
  });

  painel.appendChild(titulo);
  painel.appendChild(explicacao);
  painel.appendChild(campo);
  painel.appendChild(botao);
  painel.appendChild(resultado);

  statusBox.insertAdjacentElement("afterend", painel);
}

async function prepararProjeto() {
  const tema = temaInput.value.trim();
  const duracao = Number(duracaoInput.value);
  const formato = formatoInput.value;
  const voz = vozInput.value;
  const estilo = estiloInput.value;

  if (!tema) {
    mostrarStatus("Digite o tema do seu vídeo.");
    return;
  }

  const projeto = {
    id: Date.now(),
    nome: tema,
    tema,
    duracao,
    formato,
    narracao: voz,
    estilo,
    idioma: "pt-BR",
    status: "gerando_roteiro",
    criadoEm: new Date().toISOString(),
    roteiro: ""
  };

  const botao = form.querySelector(
    'button[type="submit"], input[type="submit"]'
  );

  const textoOriginal = botao
    ? (botao.textContent || botao.value)
    : "";

  if (botao) {
    botao.disabled = true;

    if (botao.tagName === "INPUT") {
      botao.value = "Gerando roteiro...";
    } else {
      botao.textContent = "Gerando roteiro...";
    }
  }

  const painelAntigo = document.getElementById("painelNarracao");

  if (painelAntigo) {
    painelAntigo.remove();
  }

  mostrarStatus(
    "CONECTANDO COM A INTELIGÊNCIA ARTIFICIAL...\n\n" +
    "Seu roteiro está sendo criado. Aguarde."
  );

  try {
    salvarProjeto(projeto);

    const resposta = await fetch(
      WORKER_URL + "/api/roteiro",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tema,
          duracao,
          formato,
          voz,
          estilo
        })
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok || !resultado.success) {
      throw new Error(
        resultado.details ||
        resultado.error ||
        "Não foi possível gerar o roteiro."
      );
    }

    projeto.status = "roteiro_gerado";
    projeto.roteiro = resultado.roteiro;
    projeto.atualizadoEm = new Date().toISOString();

    salvarProjeto(projeto);

    mostrarStatus(
      "ROTEIRO GERADO COM SUCESSO!\n\n" +
      "TEMA: " + tema +
      "\nDURAÇÃO: " + duracao + " minutos\n\n" +
      "================================\n\n" +
      resultado.roteiro
    );

    criarPainelNarracao(projeto);

  } catch (erro) {
    console.error("Erro ao gerar roteiro:", erro);

    projeto.status = "erro";
    projeto.erro = erro.message;

    try {
      salvarProjeto(projeto);
    } catch (erroSalvar) {
      console.error("Erro ao salvar:", erroSalvar);
    }

    mostrarStatus(
      "NÃO FOI POSSÍVEL GERAR O ROTEIRO.\n\n" +
      erro.message +
      "\n\nConfira a conexão e tente novamente."
    );

  } finally {
    if (botao) {
      botao.disabled = false;

      if (botao.tagName === "INPUT") {
        botao.value = textoOriginal;
      } else {
        botao.textContent = textoOriginal;
      }
    }
  }
}

if (form) {
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    prepararProjeto();
  });
}
