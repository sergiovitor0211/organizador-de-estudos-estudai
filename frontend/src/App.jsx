
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import { api } from "./api";

function App() {
  const [disciplinas, setDisciplinas] = useState([]);
  const [atividades, setAtividades] = useState([]);
  const [materiais, setMateriais] = useState([]);
  const [disciplinaSelecionada, setDisciplinaSelecionada] = useState("");
  const [nomeDisciplina, setNomeDisciplina] = useState("");
  const [professor, setProfessor] = useState("");
  const [descricaoDisciplina, setDescricaoDisciplina] = useState("");
  const [tituloAtividade, setTituloAtividade] = useState("");
  const [tipoAtividade, setTipoAtividade] = useState("Lista de exercícios");
  const [prazoAtividade, setPrazoAtividade] = useState("");
  const [descricaoAtividade, setDescricaoAtividade] = useState("");
  const [nomeMaterial, setNomeMaterial] = useState("");
  const [arquivoMaterial, setArquivoMaterial] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const atividadesDaDisciplina = useMemo(
    () => atividades.filter((item) => item.disciplina_id === disciplinaSelecionada),
    [atividades, disciplinaSelecionada]
  );

  const materiaisDaDisciplina = useMemo(
  () => materiais.filter(
    (item) => item.disciplina_id === disciplinaSelecionada
  ),
  [materiais, disciplinaSelecionada]
);

const dadosGrafico = useMemo(() => {
  return disciplinas.map((disciplina) => {
    const atividadesDaDisciplina = atividades.filter(
      (atividade) => atividade.disciplina_id === disciplina.id
    );

    const concluidas = atividadesDaDisciplina.filter(
      (atividade) => atividade.status === "Concluída"
    ).length;

    const pendentes = atividadesDaDisciplina.length - concluidas;

    return {
      id: disciplina.id,
      nome: disciplina.nome,
      professor: disciplina.professor,
      concluidas,
      pendentes,
      total: atividadesDaDisciplina.length,
    };
  });
}, [disciplinas, atividades]);


  async function carregarDados() {
    setErro("");

    try {
      const [listaDisciplinas, listaAtividades, listaMateriais] = await Promise.all([
        api("/disciplinas/"),
        api("/atividades/"),
        api("/materiais/"),
      ]);

      setDisciplinas(listaDisciplinas);
      setAtividades(listaAtividades);
      setMateriais(listaMateriais);

      setDisciplinaSelecionada((atual) => {
        if (atual && listaDisciplinas.some((item) => item.id === atual)) {
          return atual;
        }

        return listaDisciplinas[0]?.id ?? "";
      });
    } catch (error) {
      setErro(error.message || "Não foi possível carregar os dados.");
    } finally {
      setCarregando(false);
    }
  }

 useEffect(() => {
  const iniciarCarregamento = async () => {
    await carregarDados();
  };

  iniciarCarregamento();
}, []);

  async function executarAcao(acao, sucesso) {
  setMensagem("");
  setSalvando(true);

  try {
    await acao();

    if (sucesso) {
      setMensagem(sucesso);
    }

    await carregarDados();
    return true;
  } catch (error) {
    setErro(error.message || "Ocorreu um erro. Tente novamente.");
    return false;
  } finally {
    setSalvando(false);
  }
}

  async function criarDisciplina(event) {
  event.preventDefault();

  if (nomeDisciplina.trim().length < 2) {
    setErro("O nome da disciplina precisa ter pelo menos 2 caracteres.");
    return;
  }

  const sucesso = await executarAcao(
    () => api("/disciplinas/", {
      method: "POST",
      body: {
        nome: nomeDisciplina.trim(),
        professor: professor.trim() || null,
        descricao: descricaoDisciplina.trim() || null,
      },
    }),
    "Disciplina criada!"
  );

  if (sucesso) {
    setNomeDisciplina("");
    setProfessor("");
    setDescricaoDisciplina("");
  }
}

  async function excluirDisciplina(id) {
    if (!window.confirm("Excluir esta disciplina? As atividades e materiais vinculados também podem ser afetados.")) {
      return;
    }

    await executarAcao(
      () => api(`/disciplinas/${id}`, { method: "DELETE" }),
      "Disciplina excluída."
    );
  }

  async function criarAtividade(event) {
  event.preventDefault();

  if (!disciplinaSelecionada) {
    setErro("Selecione uma disciplina antes de cadastrar uma atividade.");
    return;
  }

  if (tituloAtividade.trim().length < 2 || !prazoAtividade) {
    setErro("Informe um título com pelo menos 2 caracteres e um prazo válido.");
    return;
  }

  const sucesso = await executarAcao(
    () => api("/atividades/", {
      method: "POST",
      body: {
        titulo: tituloAtividade.trim(),
        descricao: descricaoAtividade.trim() || null,
        tipo: tipoAtividade,
        prazo: prazoAtividade,
        status: "Pendente",
        disciplina_id: disciplinaSelecionada,
      },
    }),
    "Atividade cadastrada!"
  );

  if (sucesso) {
    setTituloAtividade("");
    setDescricaoAtividade("");
    setPrazoAtividade("");
  }
}

  async function alternarStatus(atividade) {
    const novoStatus = atividade.status === "Concluída" ? "Pendente" : "Concluída";

    await executarAcao(
      () => api(`/atividades/${atividade.id}`, {
        method: "PUT",
        body: {
          titulo: atividade.titulo,
          descricao: atividade.descricao ?? null,
          tipo: atividade.tipo,
          prazo: atividade.prazo,
          status: novoStatus,
          disciplina_id: atividade.disciplina_id,
        },
      }),
      "Status atualizado."
    );
  }

  async function excluirAtividade(id) {
    if (!window.confirm("Deseja excluir esta atividade?")) {
      return;
    }

    await executarAcao(
      () => api(`/atividades/${id}`, { method: "DELETE" }),
      "Atividade excluída."
    );
  }

  async function enviarMaterial(event) {
  event.preventDefault();

  if (!disciplinaSelecionada) {
    setErro("Selecione uma disciplina antes de enviar um material.");
    return;
  }

  if (nomeMaterial.trim().length < 2 || !arquivoMaterial) {
    setErro("Informe um nome com pelo menos 2 caracteres e selecione um PDF.");
    return;
  }

  if (
    arquivoMaterial.type !== "application/pdf" &&
    !arquivoMaterial.name.toLowerCase().endsWith(".pdf")
  ) {
    setErro("O arquivo precisa estar no formato PDF.");
    return;
  }

  const dados = new FormData();
  dados.append("nome", nomeMaterial.trim());
  dados.append("disciplina_id", disciplinaSelecionada);
  dados.append("arquivo", arquivoMaterial);

  const sucesso = await executarAcao(
    () => api("/materiais/", { method: "POST", body: dados }),
    "Material enviado!"
  );

  if (sucesso) {
    setNomeMaterial("");
    setArquivoMaterial(null);
    event.target.reset();
  }
}

  async function excluirMaterial(id) {
    if (!window.confirm("Deseja excluir este material?")) {
      return;
    }

    await executarAcao(
      () => api(`/materiais/${id}`, { method: "DELETE" }),
      "Material excluído."
    );
  }

  function abrirDownload(id) {
    window.open(
      `${api.baseUrl}/materiais/${id}/download`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const disciplinaAtual = disciplinas.find(
    (item) => item.id === disciplinaSelecionada
  );

  return (
    <main className="estrutura-aplicativo">
      <header className="barra-superior">
        <div>
          <h1 className="titulo">Estudai</h1>
          <p className="texto-grande">ORGANIZAÇÃO ACADÊMICA</p>
        </div>

        <button
          className="botao botao-discreto"
          onClick={carregarDados}
          disabled={carregando || salvando}
        >
          Atualizar
        </button>
      </header>

      {erro && (
        <div className="aviso aviso-erro" role="alert">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="aviso aviso-sucesso" role="status">
          {mensagem}
        </div>
      )}

      {carregando ? (
        <section className="painel painel-carregamento">
          Carregando seus dados...
        </section>
      ) : (
        <div className="organizacao-layout">
          <aside className="painel barra-lateral">
            <div className="cabecalho-secao">
              <div>
                <h2>Disciplinas</h2>
              </div>

              <span className="contador">{disciplinas.length}</span>
            </div>

            {disciplinas.length === 0 ? (
              <p className="estado-vazio">
                Você ainda não cadastrou disciplinas.
              </p>
            ) : (
              <ul className="lista-disciplinas">
                {disciplinas.map((disciplina) => (
                  <li key={disciplina.id}>
                    <button
                      className={`opcao-disciplina ${
                        disciplinaSelecionada === disciplina.id
                          ? "selecionada"
                          : ""
                      }`}
                      onClick={() =>
                        setDisciplinaSelecionada(disciplina.id)
                      }
                    >
                      <span className="indicador-disciplina" />
                      <span className="nome-disciplina">
                        {disciplina.nome}
                      </span>
                    </button>

                    <button
                      className="botao-icone"
                      title={`Excluir ${disciplina.nome}`}
                      aria-label={`Excluir ${disciplina.nome}`}
                      onClick={() => excluirDisciplina(disciplina.id)}
                      disabled={salvando}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form
              className="formulario-vertical formulario-nova-disciplina"
              onSubmit={criarDisciplina}
            >
              <h3>Nova disciplina</h3>

              <label>
                Nome
                <input
                  value={nomeDisciplina}
                  onChange={(e) => setNomeDisciplina(e.target.value)}
                  placeholder="Ex.: Cálculo II"
                  required
                  minLength={2}
                />
              </label>

              <label>
                Professor(a)<span className="opcional">(opcional)</span>
                <input
                  value={professor}
                  onChange={(e) => setProfessor(e.target.value)}
                  placeholder="Nome do professor"
                />
              </label>

              <label>
                Descrição <span className="opcional">(opcional)</span>
                <textarea
                  value={descricaoDisciplina}
                  onChange={(e) => setDescricaoDisciplina(e.target.value)}
                  placeholder="Informações sobre a disciplina"
                  rows="2"
                />
              </label>

              <button
                className="botao botao-principal"
                disabled={salvando}
              >
                Adicionar disciplina
              </button>
            </form>
          </aside>

          <section className="coluna-conteudo">
            {!disciplinaAtual ? (
              <section className="painel painel-boas-vindas">
                <h2>Vamos organizar seus estudos?</h2>
                <p>
                  Cadastre uma disciplina ao lado para começar a adicionar
                  atividades e materiais.
                </p>
              </section>
            ) : (
              <>

<section className="painel painel-grafico">
  <div className="cabecalho-secao">
    <div>
      <p className="texto-grande">VISÃO GERAL</p>
      <h2>Atividades por disciplina</h2>
    </div>
  </div>

  {dadosGrafico.length === 0 ? (
    <p className="estado-vazio">
      Cadastre disciplinas e atividades para visualizar o gráfico.
    </p>
  ) : (
    <>
      <div className="legenda-grafico">
        <span>
          <i className="marcador-grafico marcador-concluidas" />
          Concluídas
        </span>

        <span>
          <i className="marcador-grafico marcador-pendentes" />
          Pendentes
        </span>
      </div>

      <div className="lista-barras-grafico">
        {dadosGrafico.map((item) => {
          const percentualConcluidas = item.total
            ? (item.concluidas / item.total) * 100
            : 0;

          const percentualPendentes = item.total
            ? (item.pendentes / item.total) * 100
            : 0;

          return (
            <div className="linha-grafico" key={item.id}>
              <div className="linha-grafico-cabecalho">
                <div>
                  <strong>{item.nome}</strong>
                  <span>
                    Professor: {item.professor || "Não informado"}
                  </span>
                </div>

                <span>
                  {item.total}{" "}
                  {item.total === 1 ? "atividade" : "atividades"}
                </span>
              </div>

              <div
                className="barra-empilhada"
                role="img"
                aria-label={`${item.nome}: ${item.concluidas} concluídas e ${item.pendentes} pendentes`}
              >
                {item.total > 0 ? (
                  <>
                    <div
                      className="barra-parte-concluidas"
                      style={{ width: `${percentualConcluidas}%` }}
                    />

                    <div
                      className="barra-parte-pendentes"
                      style={{ width: `${percentualPendentes}%` }}
                    />
                  </>
                ) : null}
              </div>

              <div className="contagem-grafico">
                <span>{item.concluidas} concluídas</span>
                <span>{item.pendentes} pendentes</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  )}
</section>

                <section className="painel cabecalho-disciplina">
                  <div>
                    <p className="texto-grande">
                      DISCIPLINA SELECIONADA
                    </p>

                    <h2>{disciplinaAtual.nome}</h2>

                    {disciplinaAtual.professor && (
                      <p className="texto-secundario">
                        Professor: {disciplinaAtual.professor}
                      </p>
                    )}

                    {disciplinaAtual.descricao && (
                      <p className="descricao-disciplina">
                        {disciplinaAtual.descricao}
                      </p>
                    )}
                  </div>

                  <div className="estatisticas-disciplina">
                    <div>
                      <strong>{atividadesDaDisciplina.length}</strong>
                      <span>atividades</span>
                    </div>

                    <div>
                      <strong>{materiaisDaDisciplina.length}</strong>
                      <span>materiais</span>
                    </div>
                  </div>
                </section>

                <section className="painel">
                  <div className="cabecalho-secao">
                    <div>
                      <p className="texto-grande">ACOMPANHAMENTO</p>
                      <h2>Atividades</h2>
                    </div>

                    <span className="contador">
                      {atividadesDaDisciplina.length}
                    </span>
                  </div>

                  {atividadesDaDisciplina.length === 0 ? (
                    <p className="estado-vazio">
                      Nenhuma atividade cadastrada nesta disciplina.
                    </p>
                  ) : (
                    <ul className="lista-atividades">
                      {atividadesDaDisciplina.map((atividade) => {
                        const concluida =
                          atividade.status === "Concluída";

                        return (
                          <li
                            className={`item-atividade ${
                              concluida ? "atividade-concluida" : ""
                            }`}
                            key={atividade.id}
                          >
                            <button
                              className="botao-conclusao"
                              onClick={() => alternarStatus(atividade)}
                              aria-label={
                                concluida
                                  ? "Marcar como pendente"
                                  : "Marcar como concluída"
                              }
                              disabled={salvando}
                            >
                              {concluida ? "✓" : ""}
                            </button>

                            <div className="conteudo-atividade">
                              <strong>{atividade.titulo}</strong>

                              <span>
                                {atividade.tipo} · Prazo:{" "}
                                {new Date(
                                  `${atividade.prazo}T00:00:00`
                                ).toLocaleDateString("pt-BR")}
                              </span>

                              {atividade.descricao && (
                                <p>{atividade.descricao}</p>
                              )}
                            </div>

                            <span
                              className={`status-atividade ${
                                concluida ? "status-concluido" : ""
                              }`}
                            >
                              {atividade.status}
                            </span>

                            <button
                              className="botao-icone"
                              onClick={() =>
                                excluirAtividade(atividade.id)
                              }
                              title="Excluir atividade"
                              aria-label="Excluir atividade"
                              disabled={salvando}
                            >
                              ×
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <form
                    className="formulario-grade"
                    onSubmit={criarAtividade}
                  >
                    <h3>Adicionar atividade</h3>

                    <label className="campo-largo">
                      Título
                      <input
                        value={tituloAtividade}
                        onChange={(e) =>
                          setTituloAtividade(e.target.value)
                        }
                        placeholder="Ex.: Lista de integrais"
                        required
                        minLength={2}
                      />
                    </label>

                    <label>
                      Tipo
                      <select
                        value={tipoAtividade}
                        onChange={(e) =>
                          setTipoAtividade(e.target.value)
                        }
                      >
                        <option>Lista de exercícios</option>
                        <option>Prova</option>
                        <option>Trabalho</option>
                        <option>Leitura</option>
                        <option>Seminário</option>
                        <option>Outro</option>
                      </select>
                    </label>

                    <label>
                      Prazo
                      <input
                        type="date"
                        value={prazoAtividade}
                        onChange={(e) =>
                          setPrazoAtividade(e.target.value)
                        }
                        required
                      />
                    </label>

                    <label className="campo-largo">
                      Descrição{" "}
                      <span className="opcional">(opcional)</span>
                      <textarea
                        value={descricaoAtividade}
                        onChange={(e) =>
                          setDescricaoAtividade(e.target.value)
                        }
                        placeholder="Detalhes da atividade"
                        rows="2"
                      />
                    </label>

                    <div className="campo-largo">
                      <button
                        className="botao botao-principal"
                        disabled={salvando}
                      >
                        Adicionar atividade
                      </button>
                    </div>
                  </form>
                </section>

                <section className="painel">
                  <div className="cabecalho-secao">
                    <div>
                      <p className="texto-grande">ARQUIVOS DE APOIO</p>
                      <h2>Materiais</h2>
                    </div>

                    <span className="contador">
                      {materiaisDaDisciplina.length}
                    </span>
                  </div>

                  {materiaisDaDisciplina.length === 0 ? (
                    <p className="estado-vazio">
                      Nenhum material enviado nesta disciplina.
                    </p>
                  ) : (
                    <ul className="lista-materiais">
                      {materiaisDaDisciplina.map((material) => (
                        <li key={material.id}>
                          <div className="icone-pdf">PDF</div>

                          <div className="informacoes-material">
                            <strong>{material.nome}</strong>
                            <span>Documento PDF</span>
                          </div>

                          <button
                            className="botao botao-pequeno botao-discreto"
                            onClick={() =>
                              abrirDownload(material.id)
                            }
                          >
                            Baixar
                          </button>

                          <button
                            className="botao-icone"
                            onClick={() =>
                              excluirMaterial(material.id)
                            }
                            title="Excluir material"
                            aria-label="Excluir material"
                            disabled={salvando}
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form
                    className="formulario-grade formulario-materiais"
                    onSubmit={enviarMaterial}
                  >
                    <h3>Enviar material em PDF</h3>

                    <label className="campo-largo">
                      Nome do material
                      <input
                        value={nomeMaterial}
                        onChange={(e) =>
                          setNomeMaterial(e.target.value)
                        }
                        placeholder="Ex.: Resumo da unidade 1"
                        required
                      />
                    </label>

                    <label className="campo-largo">
                      Arquivo PDF
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) =>
                          setArquivoMaterial(
                            e.target.files?.[0] ?? null
                          )
                        }
                        required
                      />

                      <span className="texto-ajuda">
                        Selecione um arquivo PDF.
                      </span>
                    </label>

                    <div className="campo-largo">
                      <button
                        className="botao botao-principal"
                        disabled={salvando}
                      >
                        Enviar material
                      </button>
                    </div>
                  </form>
                </section>
              </>
            )}
          </section>
        </div>
      )}

      <footer>Organizador de estudos</footer>
    </main>
  );
}

export default App;
