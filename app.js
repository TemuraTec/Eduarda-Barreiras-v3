// Site v3 da Eduarda Barreiras: interações e movimento.
// Sem GSAP/Lenis, tudo continua funcionando (listas, pausa, links); só perde o movimento.
(() => {
  const raiz = document.documentElement;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const temGsap = !!(window.gsap && window.ScrollTrigger);
  const WA = "https://wa.me/5581991714614?text=";

  // ---------- Celular: fotos da história entre os parágrafos ----------
  if (matchMedia("(max-width: 820px)").matches) {
    const pars = [...document.querySelectorAll(".historia .coluna > p")];
    document.querySelectorAll(".historia .solta").forEach((f, i) => {
      const alvo = pars[Math.min(pars.length - 1, i + 1)];
      if (alvo) alvo.after(f);
    });
  }

  // ---------- Temas: abrir/fechar e mensagem pronta por tema ----------
  document.querySelectorAll(".botao-linha").forEach((a) => {
    a.href = WA + encodeURIComponent(`Olá, Eduarda! Vi o seu site e queria conversar sobre ${a.dataset.tema}.`);
  });
  document.querySelectorAll(".lista .linha").forEach((b) => {
    b.addEventListener("click", () => {
      const li = b.closest("li");
      const abrir = b.getAttribute("aria-expanded") !== "true";
      document.querySelectorAll(".lista li.aberto").forEach((o) => {
        if (o !== li) { o.classList.remove("aberto"); o.querySelector(".linha").setAttribute("aria-expanded", "false"); }
      });
      li.classList.toggle("aberto", abrir);
      b.setAttribute("aria-expanded", String(abrir));
      setTimeout(() => temGsap && ScrollTrigger.refresh(), 750);
    });
  });

  // ---------- Arco de fotos girando ----------
  const arco = document.querySelector(".arco-giro");
  const pecas = arco ? [...arco.querySelectorAll("img")] : [];
  const centro = document.querySelector(".retrato-redondo");
  let angulo = -90, velExtra = 0, arrastando = false, ultimoX = 0;
  const passo = 360 / pecas.length;
  const posicionar = () => {
    if (!arco || !centro) return;
    const a = arco.getBoundingClientRect(), c = centro.getBoundingClientRect();
    const cx = c.left + c.width / 2 - a.left, cy = c.top + c.height / 2 - a.top;
    const tam = pecas[0] ? pecas[0].offsetWidth : 96, alt = pecas[0] ? pecas[0].offsetHeight : 120;
    // Raio: não sai pelas laterais nem encosta no topo.
    const r = Math.max(110, Math.min(a.width / 2 - tam / 2 - 12, cy - alt / 2 - 72, 520));
    pecas.forEach((img, i) => {
      const t = (angulo + i * passo) * Math.PI / 180;
      const x = cx + r * Math.cos(t) - tam / 2, y = cy + r * Math.sin(t) - alt / 2;
      // Foto em pé, inclinada no máximo 8 graus; some na metade de baixo.
      img.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${(Math.cos(t) * 8).toFixed(2)}deg)`;
      img.style.setProperty("--f", Math.min(1, Math.max(0, (0.3 - Math.sin(t)) / 0.55)).toFixed(3));
    });
  };
  let antes = performance.now();
  const girar = (agora) => {
    const dt = Math.min(64, agora - antes) / 1000; antes = agora;
    if (!arrastando) angulo += (calmo ? 0 : 6) * dt + velExtra;
    velExtra *= 0.92;
    posicionar();
    requestAnimationFrame(girar);
  };
  if (arco) {
    requestAnimationFrame(girar);
    arco.addEventListener("pointerdown", (e) => { arrastando = true; ultimoX = e.clientX; arco.setPointerCapture(e.pointerId); });
    arco.addEventListener("pointermove", (e) => { if (!arrastando) return; const d = e.clientX - ultimoX; ultimoX = e.clientX; angulo += d * 0.18; velExtra = d * 0.02; });
    const soltar = () => { arrastando = false; };
    arco.addEventListener("pointerup", soltar); arco.addEventListener("pointercancel", soltar);
  }

  // ---------- Instagram: arrastar com o mouse ----------
  const trilho = document.querySelector(".trilho");
  if (trilho && mouse) {
    let ini = 0, sc = 0, moveu = false, segurando = false;
    trilho.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; segurando = true; moveu = false; ini = e.clientX; sc = trilho.scrollLeft; trilho.classList.add("arrastando"); });
    addEventListener("pointermove", (e) => { if (!segurando) return; const d = e.clientX - ini; if (Math.abs(d) > 4) moveu = true; trilho.scrollLeft = sc - d; });
    addEventListener("pointerup", () => { segurando = false; trilho.classList.remove("arrastando"); });
    trilho.addEventListener("click", (e) => { if (moveu) { e.preventDefault(); moveu = false; } }, true);
  }

  // ---------- Formulário: mensagem para o e-mail da Eduarda ----------
  const form = document.querySelector("form.mensagem");
  if (form) {
    const status = form.querySelector(".mensagem-status");
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = "mensagem-status " + (tipo || ""); };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let primeiro = null;
      form.querySelectorAll("[required]").forEach((c) => {
        const ok = c.type === "checkbox" ? c.checked : c.checkValidity() && c.value.trim() !== "";
        if (c.type !== "checkbox") c.setAttribute("aria-invalid", String(!ok));
        if (!ok && !primeiro) primeiro = c;
      });
      if (primeiro) {
        avisar(primeiro.type === "checkbox" ? "Marque a concordância para continuar." : "Confira os campos destacados.", "erro");
        primeiro.focus();
        return;
      }
      // Abre o e-mail de quem escreve, já com a mensagem pronta para a Eduarda.
      const dados = new FormData(form);
      const corpo = `Nome: ${dados.get("nome")}
E-mail: ${dados.get("email")}
WhatsApp: ${dados.get("whatsapp") || "-"}

${dados.get("mensagem")}`;
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent("Mensagem pelo site")}&body=${encodeURIComponent(corpo)}`;
      avisar("Falta só apertar enviar no seu e-mail. Se nada abriu, escreva para psi.eduardabarreiras@gmail.com ou chame no WhatsApp.", "ok");
    });
    form.querySelectorAll("input, textarea").forEach((c) => c.addEventListener("input", () => c.removeAttribute("aria-invalid")));
  }

  // ---------- Pausa de 1 minuto (respiração guiada) ----------
  const dialogo = document.querySelector(".pausa");
  const circulo = document.querySelector(".respira-circulo");
  const texto = document.querySelector(".respira-texto");
  const comecar = document.querySelector(".respira-comecar");
  let ciclo = null;
  const parar = () => { if (ciclo) { ciclo.forEach(clearTimeout); ciclo = null; } circulo.getAnimations().forEach((a) => a.cancel()); texto.textContent = "Quando quiser, comece."; comecar.hidden = false; };
  const fases = [["Inspire", 4000, 1], ["Pause", 4000, 1], ["Solte devagar", 6000, 0.45]];
  const respirar = () => {
    comecar.hidden = true; ciclo = [];
    let t = 0, escala = 0.45;
    for (let volta = 0; volta < 4; volta++) {
      fases.forEach(([nome, dur, alvo]) => {
        const de = escala;
        ciclo.push(setTimeout(() => {
          texto.textContent = nome;
          if (!calmo) circulo.animate([{ transform: `scale(${de})` }, { transform: `scale(${alvo})` }], { duration: dur, easing: "ease-in-out", fill: "forwards" });
        }, t));
        t += dur; escala = alvo;
      });
    }
    ciclo.push(setTimeout(() => { texto.textContent = "Pronto. Obrigada pela pausa."; comecar.hidden = false; comecar.textContent = "De novo"; ciclo = null; }, t));
  };
  document.querySelector(".barra-pausa")?.addEventListener("click", () => { dialogo.showModal(); lenis?.stop(); });
  document.querySelector(".pausa .fechar")?.addEventListener("click", () => dialogo.close());
  dialogo?.addEventListener("close", () => { parar(); lenis?.start(); });
  dialogo?.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
  comecar?.addEventListener("click", respirar);

  // ---------- Cortina de entrada ----------
  const cortina = document.querySelector(".cortina");
  const tirarCortina = () => cortina && cortina.remove();
  if (!temGsap || calmo) { tirarCortina(); }
  setTimeout(tirarCortina, 3500); // segurança

  let lenis = null;
  if (!temGsap || calmo) return;
  gsap.registerPlugin(ScrollTrigger);
  raiz.classList.add("mov");

  // ---------- Rolagem suave (Lenis) ligada ao ScrollTrigger ----------
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on("scroll", (e) => { ScrollTrigger.update(); velExtra += e.velocity * 0.004; });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((a) => a.addEventListener("click", (e) => {
      const alvo = document.querySelector(a.getAttribute("href"));
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -60, duration: 1.6 });
    }));
  }

  // ---------- Topo e barra reagem à rolagem ----------
  const topo = document.querySelector(".topo");
  const barra = document.querySelector(".barra");
  barra.classList.add("escondida");
  let ultimoY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (s) => {
      const y = s.scroll();
      topo.classList.toggle("fundo", y > 40);
      topo.classList.toggle("recolhe", y > 300 && y > ultimoY);
      barra.classList.toggle("escondida", y < innerHeight * 0.6);
      ultimoY = y;
    }
  });

  // ---------- Entrada ----------
  const sai = { ease: "expo.out" };
  const entrada = gsap.timeline({ delay: 0.15 });
  entrada.to(".cortina img", { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: "power2.in" })
    .to(".cortina", { yPercent: -100, duration: 1.1, ease: "expo.inOut", onComplete: tirarCortina }, "-=0.15")
    .from(".arco-giro img", { scale: 0, autoAlpha: 0, duration: 1.4, stagger: 0.05, ...sai }, "-=0.55")
    .from(".retrato-redondo", { scale: 0.3, autoAlpha: 0, duration: 1.4, ease: "back.out(1.6)" }, "<0.1")
    .from(".nome, .crp", { y: 20, autoAlpha: 0, duration: 1, stagger: 0.08, ...sai }, "<0.3")
    .fromTo(".fundo-manuscrito", { clipPath: "inset(-30% 100% -30% -10%)" }, { clipPath: "inset(-30% -10% -30% -10%)", duration: 2.2, ease: "power2.inOut" }, "<")
    .from(".titulo-abertura > *", { yPercent: 110, autoAlpha: 0, duration: 1.4, stagger: 0.1, ...sai }, "<0.2")
    .from(".abertura-pe > *", { y: 30, autoAlpha: 0, duration: 1.2, stagger: 0.1, ...sai }, "<0.4");

  // Abertura ao rolar: retrato e título se afastam, palavra manuscrita desliza.
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".abertura", start: "top top", end: "bottom top", scrub: true } })
    .to(".centro", { yPercent: -40, scale: 0.85, autoAlpha: 0 }, 0)
    .to(".titulo-abertura", { yPercent: -60, autoAlpha: 0 }, 0)
    .to(".abertura-pe", { yPercent: -40, autoAlpha: 0 }, 0)
    .to(".fundo-manuscrito", { yPercent: -30, autoAlpha: 0 }, 0)
    .to(".arco-giro", { yPercent: -18, scale: 1.08 }, 0);

  // Marca-texto: pinta a palavra-chave quando ela chega no meio da tela.
  document.querySelectorAll("mark.marca-texto").forEach((m) => {
    ScrollTrigger.create({ trigger: m, start: "top 72%", once: true, onEnter: () => m.classList.add("pinta") });
  });

  // Títulos grandes: letras sobem uma a uma.
  document.querySelectorAll(".revela-letras").forEach((h) => {
    const palavras = h.textContent.trim().split(/\s+/).map((p) =>
      `<span style="display:inline-block;white-space:nowrap;overflow:clip;padding:0 .06em .12em">${[...p].map((ch) => `<span class="l" style="display:inline-block">${ch}</span>`).join("")}</span>`
    ).join(" ");
    h.setAttribute("aria-label", h.textContent);
    h.innerHTML = `<span aria-hidden="true">${palavras}</span>`;
    gsap.from(h.querySelectorAll(".l"), {
      yPercent: 120, rotate: 8, duration: 1.3, stagger: 0.028, ...sai,
      scrollTrigger: { trigger: h, start: "top 85%", once: true }
    });
  });
  gsap.utils.toArray(".rotulo.centralizado, .sub").forEach((el) => gsap.from(el, { y: 20, autoAlpha: 0, duration: 1, ...sai, scrollTrigger: { trigger: el, start: "top 90%", once: true } }));

  // História: parágrafos aparecem saindo do desfoque; fotos em velocidades diferentes (paralaxe).
  gsap.utils.toArray(".coluna > p").forEach((p) => gsap.from(p, {
    y: 50, autoAlpha: 0, filter: "blur(8px)", duration: 1.4, ...sai, clearProps: "filter",
    scrollTrigger: { trigger: p, start: "top 88%", once: true }
  }));
  if (innerWidth > 820) {
    gsap.utils.toArray(".solta").forEach((f) => {
      const v = parseFloat(f.dataset.vel) || 1;
      gsap.fromTo(f, { y: 160 * v }, { y: -160 * v, ease: "none", scrollTrigger: { trigger: ".historia", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(f.querySelector("img"), { scale: 1.3, duration: 1.6, ...sai, scrollTrigger: { trigger: f, start: "top 95%", once: true } });
    });
  }

  // Lista de temas, passos, fichas, perguntas, trilho.
  [".lista li", ".passos li", ".fichas div", ".perguntas details", ".trilho a", ".tcc > *"].forEach((sel) => {
    ScrollTrigger.batch(sel, {
      start: "top 92%", once: true,
      onEnter: (els) => gsap.from(els, { y: 60, autoAlpha: 0, duration: 1.2, stagger: 0.09, ...sai })
    });
  });

  // Contato: "Fale comigo" escrito à mão, revelado conforme a rolagem.
  // Recorte com folga: o traço final da letra de mão passa da caixa do texto.
  gsap.fromTo(".contato-manuscrito", { clipPath: "inset(-30% 100% -30% -10%)" }, {
    clipPath: "inset(-30% -10% -30% -10%)", ease: "none",
    scrollTrigger: { trigger: ".contato", start: "top 80%", end: "top 25%", scrub: 1 }
  });

  // ---------- Cursor e botões magnéticos (só com mouse) ----------
  if (mouse) {
    const cursor = document.querySelector(".cursor");
    const cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
    addEventListener("pointermove", (e) => { cx(e.clientX); cy(e.clientY); });
    document.querySelectorAll("a, button, summary, .arco-giro, .trilho").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("grande"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("grande"));
    });
    document.querySelectorAll(".botao, .pilula, .barra-wa").forEach((b) => {
      const mx = gsap.quickTo(b, "x", { duration: 0.6, ease: "elastic.out(1, .4)" });
      const my = gsap.quickTo(b, "y", { duration: 0.6, ease: "elastic.out(1, .4)" });
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  document.querySelectorAll("details").forEach((d) => d.addEventListener("toggle", () => ScrollTrigger.refresh()));
})();
