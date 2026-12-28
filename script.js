
"use strict";

const WORKER_URL = "https://lcxeet-video-ai.lucianorazer2k22.workers.dev";

const form = document.getElementById("videoForm");
const statusBox = document.getElementById("status");

const temaInput = document.getElementById("tema");
const duracaoInput = document.getElementById("duracao");
const formatoInput = document.getElementById("formato");
const vozInput = document.getElementById("voz");
const estiloInput = document.getElementById("estilo");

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
