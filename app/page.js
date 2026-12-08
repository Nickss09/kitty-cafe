"use client";
import { useEffect, useState } from "react";

const GOAL = 5000;
const TIME = 120;
const UPGRADES = [
  { id: "oven", name: "Forninho Rosa", emoji: "🧁", base: 15, cps: 1 },
  { id: "barista", name: "Barista Fofo", emoji: "☕", base: 100, cps: 5 },
  { id: "shop", name: "Loja de Laços", emoji: "🎀", base: 500, cps: 25 },
  { id: "truck", name: "Food Truck", emoji: "🚚", base: 2500, cps: 120 },
];

const initial = () => ({
  coins: 0,
  earned: 0,
  click: 1,
  clickLvl: 0,
  owned: { oven: 0, barista: 0, shop: 0, truck: 0 },
  time: TIME,
});
const cps = (o) => UPGRADES.reduce((s, u) => s + u.cps * (o[u.id] || 0), 0);
const cost = (base, n) => Math.floor(base * Math.pow(1.15, n));
const clickCost = (lvl) => Math.floor(50 * Math.pow(1.6, lvl));
const fmt = (n) => Math.floor(n).toLocaleString("pt-BR");
const clock = (t) => {
  const s = Math.ceil(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export default function Home() {
  const [status, setStatus] = useState("menu"); // menu | play | won | lost
  const [g, setG] = useState(initial);
  const [bow, setBow] = useState(null);
  const [pop, setPop] = useState(null);

  const start = () => {
    setG(initial());
    setBow(null);
    setStatus("play");
  };

  const gain = (amount) =>
    setG((p) => ({ ...p, coins: p.coins + amount, earned: p.earned + amount }));

  const bake = () => {
    gain(g.click);
    setPop({ id: Math.random(), text: `+${g.click}` });
  };

  const buy = (id) =>
    setG((p) => {
      const u = UPGRADES.find((x) => x.id === id);
      const c = cost(u.base, p.owned[id]);
      if (p.coins < c) return p;
      return { ...p, coins: p.coins - c, owned: { ...p.owned, [id]: p.owned[id] + 1 } };
    });

  const buyClick = () =>
    setG((p) => {
      const c = clickCost(p.clickLvl);
      if (p.coins < c) return p;
      return { ...p, coins: p.coins - c, click: p.click + 2, clickLvl: p.clickLvl + 1 };
    });

  const catchBow = () => {
    gain(Math.max(25, cps(g.owned) * 10));
    setBow(null);
  };

  // Relógio e renda automática
  useEffect(() => {
    if (status !== "play") return;
    const t = setInterval(() => {
      setG((p) => {
        const e = cps(p.owned) / 10;
        return { ...p, coins: p.coins + e, earned: p.earned + e, time: Math.max(0, p.time - 0.1) };
      });
    }, 100);
    return () => clearInterval(t);
  }, [status]);

  // Vitória ou derrota
  useEffect(() => {
    if (status !== "play") return;
    if (g.earned >= GOAL) setStatus("won");
    else if (g.time <= 0) setStatus("lost");
  }, [g, status]);

  // Laço dourado bônus
  useEffect(() => {
    if (status !== "play") return;
    const t = setInterval(() => {
      setBow({ id: Math.random(), x: 8 + Math.random() * 78, y: 12 + Math.random() * 60 });
    }, 8000);
    return () => clearInterval(t);
  }, [status]);
  useEffect(() => {
    if (!bow) return;
    const t = setTimeout(() => setBow(null), 3500);
    return () => clearTimeout(t);
  }, [bow]);

  // Teclado: Espaço = assar, 1-4 = melhorias, 5 = receita, Enter = iniciar/reiniciar
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (status !== "play") {
        if (e.key === "Enter") start();
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        bake();
      } else if (["1", "2", "3", "4"].includes(e.key)) buy(UPGRADES[Number(e.key) - 1].id);
      else if (e.key === "5") buyClick();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (status === "menu") {
    return (
      <main className="screen">
        <div className="card hero">
          <div className="logo">🎀</div>
          <h1>Kitty Café Tycoon</h1>
          <p className="sub">Abra seu café fofo e conquiste a vizinhança!</p>
          <ul className="rules">
            <li>Clique no gatinho (ou aperte Espaço) para assar biscoitos e ganhar moedas.</li>
            <li>Compre ajudantes: eles ganham moedas sozinhos. Teclas 1 a 4.</li>
            <li>Pegue os laços dourados que aparecem para ganhar um bônus.</li>
            <li>Junte {fmt(GOAL)} moedas em {clock(TIME)} para vencer.</li>
          </ul>
          <button className="btn big" onClick={start}>Abrir o café</button>
          <p className="hint">ou aperte Enter</p>
        </div>
      </main>
    );
  }

  const rate = cps(g.owned);
  const pct = Math.min(100, (g.earned / GOAL) * 100);
  const over = status !== "play";

  return (
    <main className="game">
      <header className="hud">
        <div className="stat"><span>Moedas</span><b>🪙 {fmt(g.coins)}</b></div>
        <div className="stat"><span>Por segundo</span><b>✨ {fmt(rate)}</b></div>
        <div className={`stat ${g.time <= 20 ? "urgent" : ""}`}><span>Tempo</span><b>⏰ {clock(g.time)}</b></div>
      </header>

      <div className="goal">
        <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        <small>Meta: {fmt(g.earned)} / {fmt(GOAL)} moedas</small>
      </div>

      <section className="board">
        <div className="stage">
          <button className="kitty" onClick={bake} aria-label="Assar biscoito">
            <span className="bowtie">🎀</span>
            <span className="face">🐱</span>
          </button>
          <p className="tip">Espaço ou clique: +{g.click} por biscoito</p>
          {pop && <span key={pop.id} className="pop">{pop.text}</span>}
          {bow && (
            <button
              key={bow.id}
              className="golden"
              style={{ left: `${bow.x}%`, top: `${bow.y}%` }}
              onClick={catchBow}
              aria-label="Pegar laço dourado"
            >🎀</button>
          )}
        </div>

        <aside className="shop">
          <h2>Loja do café</h2>
          {UPGRADES.map((u, i) => {
            const c = cost(u.base, g.owned[u.id]);
            return (
              <button key={u.id} className="item" disabled={g.coins < c} onClick={() => buy(u.id)}>
                <span className="em">{u.emoji}</span>
                <span className="txt">
                  <b>{u.name}</b>
                  <small>+{u.cps}/s · você tem {g.owned[u.id]}</small>
                </span>
                <span className="price">🪙 {fmt(c)}<kbd>{i + 1}</kbd></span>
              </button>
            );
          })}
          <button className="item" disabled={g.coins < clickCost(g.clickLvl)} onClick={buyClick}>
            <span className="em">⭐</span>
            <span className="txt"><b>Receita especial</b><small>+2 por clique</small></span>
            <span className="price">🪙 {fmt(clickCost(g.clickLvl))}<kbd>5</kbd></span>
          </button>
        </aside>
      </section>

      {over && (
        <div className="overlay">
          <div className="card hero">
            <div className="logo">{status === "won" ? "🏆" : "😿"}</div>
            <h1>{status === "won" ? "Café de sucesso!" : "O tempo acabou"}</h1>
            <p className="sub">
              {status === "won"
                ? `Você juntou ${fmt(g.earned)} moedas e sobrou ${clock(g.time)}.`
                : `Você juntou ${fmt(g.earned)} de ${fmt(GOAL)} moedas. Tente de novo com mais ajudantes.`}
            </p>
            <button className="btn big" onClick={start}>Jogar de novo</button>
            <p className="hint">ou aperte Enter</p>
          </div>
        </div>
      )}
    </main>
  );
}
