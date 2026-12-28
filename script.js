
"use strict";

const form = document.getElementById("videoForm");

const statusBox = document.getElementById("status");

const temaInput = document.getElementById("tema");

const duracaoInput = document.getElementById("duracao");

const formatoInput = document.getElementById("formato");

const vozInput = document.getElementById("voz");

const estiloInput = document.getElementById("estilo");

function mostrarStatus(mensagem) {
  statusBox.style.display = "block";
  statusBox.textContent = mensagem;
}

function prepararProjeto() {
  const tema = temaInput.value.trim();

  const duracao = duracaoInput.value;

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
    tema: tema,
    duracao: Number(duracao),
    formato: formato,
    narracao: voz,
    estilo: estilo,
    idioma: "pt-BR",
    status: "aguardando_ia",
    criadoEm: new Date().toISOString()
  };

  try {
    const projetosSalvos = JSON.parse(
      localStorage.getItem("lcxeet_projetos") || "[]"
    );

    projetosSalvos.unshift(projeto);

    localStorage.setItem(
      "lcxeet_projetos",
      JSON.stringify(projetosSalvos)
    );

    mostrarStatus(
      "PROJETO PREPARADO COM SUCESSO!\n\n" +
      "Tema: " + projeto.tema + "\n" +
      "Duração: " + projeto.duracao + " minutos\n" +
      "Formato: " + projeto.formato + "\n" +
      "Narração: " + projeto.narracao + "\n" +
      "Estilo: " + projeto.estilo + "\n\n" +
      "Projeto salvo! A conexão com a inteligência artificial será adicionada nas próximas etapas."
    );

  } catch (erro) {
    console.error("Erro ao salvar projeto:", erro);

    mostrarStatus(
      "Não foi possível salvar o projeto. Tente novamente."
    );
  }
}

if (form) {
  form.addEventListener("submit", function(event) {
    event.preventDefault();
    prepararProjeto();
  });
}

