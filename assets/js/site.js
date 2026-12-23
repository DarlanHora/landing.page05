(function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");

  const criar = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto != null) el.textContent = texto;
    return el;
  };
  const icone = (id, classe) => {
    const t = document.createElement("template");
    t.innerHTML = `<svg class="${classe || "icone"}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
    return t.content.firstChild;
  };
  const reais = (v) => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const precoTexto = (i) => (i.aPartirDe ? "a partir de " : "") + reais(i.preco);
  const linkZap = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

  /* Links simples de WhatsApp */
  const MSG_PADRAO = "Olá! Vim pelo site e gostaria de agendar um horário.";
  $$("[data-zap]").forEach((a) => { a.href = linkZap(a.dataset.zap || MSG_PADRAO); });
  $$("[data-aviso]").forEach((p) => { p.textContent = AVISO_PRECOS; });

  /* Menu do celular */
  const botaoMenu = $("#botao-menu"), menu = $("#menu");
  const abrirMenu = (abrir) => {
    botaoMenu.setAttribute("aria-expanded", abrir);
    botaoMenu.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    menu.classList.toggle("aberto", abrir);
  };
  botaoMenu.addEventListener("click", () => abrirMenu(botaoMenu.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("click", (e) => { if (!e.target.closest(".cabecalho")) abrirMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) { abrirMenu(false); botaoMenu.focus(); }
  });

  /* Cabeçalho: some ao descer e volta ao subir um pouco */
  const cabecalho = $(".cabecalho");
  let yAntes = Math.max(scrollY, 0), subida = 0;
  const mostrarCabecalho = () => {
    cabecalho.classList.remove("escondido");
    cabecalho.classList.toggle("rolou", scrollY > 8);
  };
  addEventListener("scroll", () => {
    const fim = document.documentElement.scrollHeight - innerHeight;
    const y = Math.min(Math.max(scrollY, 0), fim); /* ignora o "elástico" do iPhone */
    const passo = y - yAntes;
    yAntes = y;
    if (y <= 8) { subida = 0; mostrarCabecalho(); return; }
    if (passo > 0) {
      subida = 0;
      const emUso = menu.classList.contains("aberto") || cabecalho.querySelector(":focus-visible");
      if (y > 24 && !emUso) cabecalho.classList.add("escondido");
      else if (emUso) mostrarCabecalho();
    } else if (passo < 0) {
      subida -= passo;
      if (subida > 12) mostrarCabecalho();
    }
  }, { passive: true });
  /* quem navega pelo teclado vê o cabeçalho ao chegar nele */
  cabecalho.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) mostrarCabecalho(); });
  if (scrollY > 8) mostrarCabecalho();

  /* Nome no cabeçalho aparece quando o letreiro sai da tela */
  new IntersectionObserver(([e]) => $(".cabecalho").classList.toggle("com-nome", !e.isIntersecting), { rootMargin: "-64px 0px 0px" })
    .observe($(".letreiro"));

  /* Reflexo do letreiro: uma passada ao abrir e depois acompanha a rolagem */
  const ouro = $("#ouro");
  if (!semMovimento.matches) {
    let entrada = -520, pedido = 0;
    const pintar = () => { pedido = 0; ouro.setAttribute("gradientTransform", `translate(${(entrada + Math.min(scrollY, 900) * 0.45).toFixed(1)} 0)`); };
    const inicio = performance.now() + 1100; /* o brilho passa enquanto o ouro preenche */
    const passo = (agora) => {
      const t = Math.min(Math.max(agora - inicio, 0) / 2200, 1);
      entrada = -520 * Math.pow(1 - t, 3);
      pintar();
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    addEventListener("scroll", () => { if (!pedido && scrollY < 1000) pedido = requestAnimationFrame(pintar); }, { passive: true });
  }

  /* Serviços e preços: abas */
  const abas = $("#abas"), paineis = $("#paineis");
  SERVICOS.forEach((cat, n) => {
    const aba = criar("button", "aba", cat.nome);
    aba.type = "button"; aba.id = "aba-" + cat.id;
    aba.setAttribute("role", "tab");
    aba.setAttribute("aria-controls", "painel-" + cat.id);
    abas.append(aba);

    const painel = criar("div", "painel");
    painel.id = "painel-" + cat.id;
    painel.setAttribute("role", "tabpanel");
    painel.setAttribute("aria-labelledby", aba.id);
    painel.tabIndex = 0;

    const lado = criar("div", "painel-lado");
    lado.append(icone(cat.id, "icone icone-cat"), criar("h3", null, cat.titulo || cat.nome), criar("p", null, cat.nota));

    if (cat.itens.length) {
      const lista = criar("ul", "precos");
      cat.itens.forEach((i) => {
        const li = criar("li");
        const nome = criar("span", "preco-nome", i.nome);
        if (cat.detalhe) nome.append(criar("small", null, cat.detalhe));
        if (i.confirmar) nome.append(criar("small", "confirmar", `[${i.confirmar}]`));
        const valor = criar("span", "preco-valor");
        if (i.aPartirDe) valor.append(criar("small", null, "a partir de "));
        valor.append(criar("strong", null, reais(i.preco)));
        li.append(nome, valor);
        lista.append(li);
      });
      const ir = criar("a", "botao botao-linha", "Marcar e pedir horário");
      ir.href = "#monte";
      ir.addEventListener("click", () => { $$("#grupos details").forEach((d) => { d.open = d.dataset.cat === cat.id; }); });
      lado.append(ir);
      painel.append(lado, lista);
    } else {
      painel.classList.add("painel-consulta");
      const zap = criar("a", "botao botao-ouro", "Consulte pelo WhatsApp");
      zap.prepend(icone("zap"));
      zap.href = linkZap(`Olá! Vim pelo site e gostaria de saber os serviços e valores de ${cat.nome.toLowerCase()}.`);
      zap.target = "_blank"; zap.rel = "noopener";
      lado.append(zap);
      painel.append(lado);
    }
    paineis.append(painel);
  });
  const listaAbas = $$(".aba");
  const escolherAba = (n, focar) => {
    listaAbas.forEach((a, i) => {
      a.setAttribute("aria-selected", i === n);
      a.tabIndex = i === n ? 0 : -1;
      paineis.children[i].hidden = i !== n;
    });
    if (focar) listaAbas[n].focus();
  };
  listaAbas.forEach((a, i) => {
    a.addEventListener("click", () => escolherAba(i));
    a.addEventListener("keydown", (e) => {
      const fim = listaAbas.length - 1;
      const alvo = { ArrowRight: i === fim ? 0 : i + 1, ArrowLeft: i ? i - 1 : fim, Home: 0, End: fim }[e.key];
      if (alvo !== undefined) { e.preventDefault(); escolherAba(alvo, true); }
    });
  });
  escolherAba(0);

  /* Monte seu atendimento (nada é salvo: recarregou a página, zerou) */
  const grupos = $("#grupos"), opcoes = [];
  SERVICOS.forEach((cat, n) => {
    const grupo = criar("details", "grupo");
    grupo.dataset.cat = cat.id;
    grupo.open = n === 0;
    const topo = criar("summary");
    const conta = criar("span", "conta");
    topo.append(criar("span", "grupo-nome", cat.titulo || cat.nome), conta, icone("seta", "icone seta"));
    const lista = criar("ul");
    const itens = cat.itens.length ? cat.itens : [{ nome: cat.nome, consulta: true }];
    itens.forEach((item) => {
      const li = criar("li"), rotulo = criar("label", "opcao"), caixa = criar("input");
      caixa.type = "checkbox";
      const nome = criar("span", "opcao-nome", item.consulta ? `Quero fazer as ${cat.nome.toLowerCase()}` : item.nome);
      if (cat.detalhe) nome.append(criar("small", null, cat.detalhe));
      const valor = criar("span", "opcao-valor");
      if (item.aPartirDe) valor.append(criar("small", null, "a partir de "));
      valor.append(item.consulta ? "a consultar" : reais(item.preco));
      rotulo.append(caixa, nome, valor);
      li.append(rotulo); lista.append(li);
      opcoes.push({ caixa, item, cat, conta });
      caixa.addEventListener("change", atualizar);
    });
    grupo.append(topo, lista);
    grupos.append(grupo);
  });

  const total = $("#total"), qtd = $("#qtd"), pedir = $("#pedir"), limpar = $("#limpar"), erro = $("#erro"), escolhidos = $("#escolhidos");
  const nomeCompleto = ({ item, cat }) => {
    if (cat.id === "depilacao") return `Depilação: ${item.nome.toLowerCase()}`;
    if (cat.id === "clareamento") return `Clareamento de pele: ${item.nome.toLowerCase()} (${cat.detalhe})`;
    return item.nome;
  };

  function atualizar() {
    const marcados = opcoes.filter((o) => o.caixa.checked);
    const comPreco = marcados.filter((o) => !o.item.consulta);
    const consulta = marcados.filter((o) => o.item.consulta);
    const soma = comPreco.reduce((s, o) => s + o.item.preco, 0);

    $$(".conta", grupos).forEach((c) => {
      const n = marcados.filter((o) => o.conta === c).length;
      c.textContent = n ? `${n} ${n === 1 ? "marcado" : "marcados"}` : "";
    });
    qtd.textContent = !marcados.length ? "Nenhum serviço marcado" : marcados.length === 1 ? "1 serviço marcado" : `${marcados.length} serviços marcados`;
    total.textContent = !comPreco.length && consulta.length ? "a consultar" : reais(soma);
    $("#mais-consulta").textContent = comPreco.length && consulta.length ? `+ ${consulta.map((o) => o.cat.nome.toLowerCase()).join(", ")} a consultar` : "";
    escolhidos.replaceChildren(...marcados.map((o) => criar("li", null, nomeCompleto(o))));
    limpar.hidden = !marcados.length;
    pedir.classList.toggle("vazio", !marcados.length);

    if (marcados.length) {
      erro.textContent = "";
      const estimativa = comPreco.length ? `Estimativa a partir de ${reais(soma)}${consulta.length ? " (sem contar o que está a consultar)" : ""}` : "Valor a consultar";
      pedir.href = linkZap([
        "Olá! Vim pelo site e gostaria de pedir um horário para:",
        "",
        ...marcados.map((o) => `• ${nomeCompleto(o)}: ${o.item.consulta ? "a consultar" : precoTexto(o.item)}`),
        "",
        estimativa,
        "",
        "Quais dias e horários vocês têm disponíveis?"
      ].join("\n"));
    } else {
      pedir.href = "#monte";
    }
  }
  pedir.addEventListener("click", (e) => {
    if (opcoes.some((o) => o.caixa.checked)) return;
    e.preventDefault();
    erro.textContent = "Marque pelo menos um serviço para montar o pedido.";
    if (!$("details[open]", grupos)) grupos.firstElementChild.open = true;
  });
  limpar.addEventListener("click", () => {
    opcoes.forEach((o) => { o.caixa.checked = false; });
    atualizar();
    pedir.focus({ preventScroll: true });
  });
  atualizar();

  /* Galeria */
  const trilho = $("#trilho"), antes = $("#antes"), depois = $("#depois");
  const andar = (d) => trilho.scrollBy({ left: d * trilho.clientWidth * 0.8, behavior: semMovimento.matches ? "auto" : "smooth" });
  const setas = () => {
    const resto = trilho.scrollWidth - trilho.clientWidth;
    $("#setas").hidden = resto < 4;
    antes.disabled = trilho.scrollLeft < 4;
    depois.disabled = trilho.scrollLeft > resto - 4;
  };
  antes.addEventListener("click", () => andar(-1));
  depois.addEventListener("click", () => andar(1));
  trilho.addEventListener("scroll", setas, { passive: true });
  addEventListener("resize", setas);
  setas();

  /* Scroll Reveal: cada item aparece uma vez, quando entra na tela.
     A barra de "Pedir horário" fica de fora para estar sempre à mão. */
  if (!semMovimento.matches) {
    const itens = $$([
      ".secao-topo > *", "#abas", "#painel-cabelos .painel-lado", "#painel-cabelos .precos li", ".grupo",
      ".trilho li", ".avatar", ".sobre-grade > div > *", ".motivos-grade > h2", ".motivos > div",
      ".duvidas-grade > h2", ".duvidas details", ".chegar-texto > *", ".mapa"
    ].join(","));
    const mostrar = (el, ordem) => {
      vigia.unobserve(el);
      el.style.setProperty("--ordem", ordem);
      el.classList.add("visto");
      setTimeout(() => { el.classList.remove("revelar", "foto", "visto"); el.style.removeProperty("--ordem"); }, 950 + ordem * 80);
    };
    const vigia = new IntersectionObserver((lista) => {
      let ordem = 0;
      lista.forEach((e) => {
        if (e.isIntersecting) mostrar(e.target, Math.min(ordem++, 5));
      });
      /* quem foi pulado por um link do menu aparece também */
      $$(".revelar:not(.visto):not(.foto)").forEach((el) => { if (el.getBoundingClientRect().bottom < 0) mostrar(el, 0); });
    }, { rootMargin: "0px 0px -9% 0px" });
    itens.forEach((el) => {
      el.classList.add("revelar");
      if (el.closest(".trilho")) el.classList.add("foto");
      else vigia.observe(el);
    });
    /* as fotos entram juntas, em sequência, inclusive as que estão fora do lado da tela */
    const vigiaFotos = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.bottom >= 0) return;
      vigiaFotos.disconnect();
      $$("li", trilho).forEach((el, i) => mostrar(el, i));
    }, { rootMargin: "0px 0px -15% 0px" });
    vigiaFotos.observe(trilho);
  }
})();
