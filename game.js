(() => {
  "use strict";

  const WIDTH = 8;
  const HEIGHT = 6;
  const SAVE_KEY = "ashenfall-tactics-save";
  const HEROES = [
    { id: "knight", name: "Aldric", role: "Hüter", icon: "🛡️", hp: 18, move: 3, range: 1, attack: 5, ability: "Schildwall", abilityText: "Rüstet euch und fügt jedem angrenzenden Gegner 4 Schadenspunkte zu." },
    { id: "ranger", name: "Mira", role: "Waldläuferin", icon: "🏹", hp: 13, move: 4, range: 3, attack: 4, ability: "Durchdringender Schuss", abilityText: "Feuert einen gezielten Schuss auf einen Gegner innerhalb von 4 Feldern ab und verursacht 7 Schaden." },
    { id: "mage", name: "Soren", role: "Arkanist", icon: "🔮", hp: 11, move: 3, range: 3, attack: 5, ability: "Glutstoß", abilityText: "Trifft ein Ziel und Gegner in der Nähe mit 5 Schadenspunkten." },
  ];
  const MISSIONS = [
    {
      army: "Dornenklan",
      title: "Die Dornenwaldstraße", region: "Westmark",
      briefing: "Die Goblins haben den alten Waldweg besetzt. Räumt den Hinterhalt, bevor die Karawane eintrifft.",
      terrain: { forest: [10, 11, 18, 26, 35, 44], blocked: [20] },
      enemies: [
        { type: "goblin", name: "Dornenpirscher", icon: "👺", hp: 8, move: 3, range: 1, attack: 3, x: 6, y: 1 },
        { type: "goblin", name: "Straßenjäger", icon: "👺", hp: 8, move: 3, range: 1, attack: 3, x: 7, y: 3 },
        { type: "archer", name: "Dornenbogenschütze", icon: "🏹", hp: 7, move: 2, range: 3, attack: 3, x: 6, y: 5 },
      ],
    },
    {
      army: "Gruftlegion",
      title: "Die versunkene Kapelle", region: "Hohlsumpf",
      briefing: "Eine vergessene Kapelle erwacht im Moor. Schickt ihre ruhelosen Wächter zur ewigen Ruhe.",
      terrain: { water: [9, 10, 17, 18, 27, 28, 35, 36, 43], ruins: [20, 21, 29, 30, 38] , blocked: [21, 30] },
      enemies: [
        { type: "skeleton", name: "Kapellenwache", icon: "💀", hp: 10, move: 2, range: 1, attack: 4, x: 6, y: 0 },
        { type: "skeleton", name: "Eidgebundener", icon: "💀", hp: 10, move: 2, range: 1, attack: 4, x: 7, y: 3 },
        { type: "archer", name: "Knochenbogenschütze", icon: "🏹", hp: 8, move: 2, range: 3, attack: 3, x: 6, y: 5 },
        { type: "brute", name: "Grabeshüter", icon: "👹", hp: 14, move: 2, range: 1, attack: 5, x: 5, y: 2 },
      ],
    },
    {
      army: "Aschebund",
      title: "Die Aschenfeste", region: "Zindergipfel",
      briefing: "Der Hexer wartet in der Feste. Zerschlagt das letzte Heer und beendet den Aschenfall.",
      terrain: { ruins: [10, 11, 12, 19, 20, 27, 28, 35, 36, 43], forest: [6, 15, 46], blocked: [11, 20, 28, 36] },
      enemies: [
        { type: "goblin", name: "Zinderwache", icon: "👺", hp: 10, move: 3, range: 1, attack: 4, x: 7, y: 0 },
        { type: "brute", name: "Aschenbrut", icon: "👹", hp: 16, move: 2, range: 1, attack: 5, x: 7, y: 3 },
        { type: "archer", name: "Gluthexer", icon: "🧙", hp: 11, move: 2, range: 3, attack: 4, x: 6, y: 5 },
        { type: "skeleton", name: "Festungswächter", icon: "💀", hp: 12, move: 2, range: 1, attack: 4, x: 5, y: 1 },
        { type: "brute", name: "Der Aschenfürst", icon: "👹", hp: 20, move: 2, range: 1, attack: 6, x: 7, y: 2 },
      ],
    },
    {
      army: "Eisenkönigreich",
      title: "Der schwarze Pass", region: "Eisenmark",
      briefing: "Das Eisenkönigreich sperrt den letzten Pass. Durchbrecht seine Phalanx und stellt euch dem Kriegsherrn.",
      terrain: { ruins: [9, 10, 17, 18, 26, 27, 35, 36, 44, 45], blocked: [18, 27, 36, 45], forest: [4, 12, 47] },
      enemies: [
        { type: "brute", name: "Eisenschild", icon: "🛡️", hp: 18, move: 2, range: 1, attack: 6, x: 7, y: 0 },
        { type: "goblin", name: "Passräuber", icon: "👺", hp: 10, move: 3, range: 1, attack: 4, x: 6, y: 2 },
        { type: "archer", name: "Schwarzarmbrust", icon: "🏹", hp: 9, move: 2, range: 3, attack: 4, x: 7, y: 5 },
        { type: "brute", name: "Stahlbrecher", icon: "👹", hp: 17, move: 2, range: 1, attack: 6, x: 5, y: 4 },
        { type: "brute", name: "Der Kriegsherr", icon: "⚔️", hp: 24, move: 2, range: 1, attack: 7, x: 7, y: 3 },
      ],
    },
  ];

  const app = document.querySelector("#app");
  const freshSave = () => ({ unlocked: 0, completed: [] });
  let save = loadSave();
  let battle = null;

  function loadSave() {
    try {
      const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (stored && Number.isInteger(stored.unlocked) && Array.isArray(stored.completed)) {
        return {
          unlocked: Math.max(0, Math.min(MISSIONS.length - 1, stored.unlocked)),
          completed: stored.completed.filter((index) => Number.isInteger(index) && index >= 0 && index < MISSIONS.length),
        };
      }
    } catch (error) {
      console.warn("Kampagnenspeicherstand konnte nicht gelesen werden:", error);
    }
    return freshSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (error) {
      console.warn("Kampagnenfortschritt konnte nicht gespeichert werden:", error);
    }
  }

  function renderCampaign() {
    battle = null;
    app.innerHTML = `
      <header class="topbar">
        <div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><div><div class="brand-name">Aschenfall-Taktik</div><div class="brand-sub">Eine Fantasie-Kampagne</div></div></div>
        <div class="eyebrow">Kapitel I · Das letzte Licht</div>
      </header>
      <section class="hero-panel">
        <div class="hero-copy">
          <div class="eyebrow">Das Reich verfällt</div>
          <h1>Tretet dem<br>Aschenfall entgegen.</h1>
          <p class="intro-copy">Sammelt eure Gefährten, führt eure Truppe auf dem Schlachtfeld und drängt die Dunkelheit zurück, die sich über das Reich ausbreitet. Jeder Zug zählt.</p>
          <div class="hero-actions">
            <button class="button button-primary" data-start="${save.unlocked}">${save.completed.length ? "Kampagne fortsetzen" : "Kampagne beginnen"} <span aria-hidden="true">→</span></button>
            ${save.completed.length ? '<button class="button button-quiet" data-reset>Fortschritt löschen</button>' : ""}
          </div>
        </div>
      </section>
      <section aria-labelledby="missions-title">
        <div class="section-heading"><h2 id="missions-title">Eure Reise</h2><span class="progress-label">${save.completed.length} von ${MISSIONS.length} Missionen abgeschlossen</span></div>
        <div class="mission-grid">
          ${MISSIONS.map((mission, index) => {
            const isUnlocked = index <= save.unlocked;
            const complete = save.completed.includes(index);
            return `<article class="mission-card ${isUnlocked ? "" : "locked"}">
              <div class="mission-number">Mission 0${index + 1} · ${mission.region}</div>
              <div class="army-tag">Armee: ${mission.army}</div>
              <h3>${mission.title}</h3><p>${mission.briefing}</p>
              <div class="mission-footer"><span class="mission-state ${isUnlocked ? "" : "locked-state"}">${complete ? "✓ Abgeschlossen" : isUnlocked ? "Bereit zum Einsatz" : "🔒 Gesperrt"}</span>
              <button class="button ${isUnlocked ? "button-primary" : ""}" data-start="${index}" ${isUnlocked ? "" : "disabled"}>${complete ? "Erneut spielen" : isUnlocked ? "Mission spielen" : "Gesperrt"}</button></div>
            </article>`;
          }).join("")}
        </div>
      </section>
      <section class="party-strip" aria-label="Eure Gruppe">
        ${HEROES.map((hero) => `<div class="party-chip"><span aria-hidden="true">${hero.icon}</span><div><strong>${hero.name}</strong><small>${hero.role}</small></div></div>`).join("")}
      </section>`;
    app.querySelectorAll("[data-start]").forEach((button) => button.addEventListener("click", () => startMission(Number(button.dataset.start))));
    app.querySelector("[data-reset]")?.addEventListener("click", () => {
      if (window.confirm("Soll der gesamte Kampagnenfortschritt gelöscht werden? Dies kann nicht rückgängig gemacht werden.")) {
        save = freshSave();
        persistSave();
        renderCampaign();
      }
    });
  }

  function startMission(missionIndex) {
    if (!Number.isInteger(missionIndex) || missionIndex < 0 || missionIndex > save.unlocked) return;
    const mission = MISSIONS[missionIndex];
    const party = HEROES.map((hero, index) => ({ ...hero, team: "ally", x: index === 2 ? 1 : 0, y: [1, 3, 5][index], maxHp: hero.hp, moved: false, acted: false, abilityUsed: false }));
    const foes = mission.enemies.map((enemy, index) => ({ ...enemy, id: `enemy-${index}`, team: "enemy", maxHp: enemy.hp, moved: false, acted: false }));
    battle = {
      missionIndex, party: [...party, ...foes], turn: "ally", turnNumber: 1, selectedId: null,
      attackMode: false, abilityMode: false, message: "Wähle einen Helden, um seine Bewegungs- und Angriffsreichweite anzuzeigen.",
      log: ["Deine Gruppe betritt das Schlachtfeld."], result: null,
    };
    renderBattle();
  }

  function living(team) {
    return battle.party.filter((unit) => unit.team === team && unit.hp > 0);
  }
  function unitAt(x, y) {
    return battle.party.find((unit) => unit.hp > 0 && unit.x === x && unit.y === y);
  }
  function selectedUnit() {
    return battle.party.find((unit) => unit.id === battle.selectedId);
  }
  function tileIndex(x, y) { return y * WIDTH + x; }
  function tilePos(index) { return { x: index % WIDTH, y: Math.floor(index / WIDTH) }; }
  function distance(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
  function inBounds(x, y) { return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT; }
  function missionTerrain() { return MISSIONS[battle.missionIndex].terrain; }
  function terrainAt(x, y) {
    const index = tileIndex(x, y);
    const terrain = missionTerrain();
    if (terrain.blocked.includes(index)) return "blocked";
    if (terrain.forest.includes(index)) return "forest";
    if (terrain.water?.includes(index)) return "water";
    if (terrain.ruins?.includes(index)) return "ruins";
    return "";
  }
  function walkable(x, y) {
    return inBounds(x, y) && !["blocked", "water"].includes(terrainAt(x, y)) && !unitAt(x, y);
  }

  function reachable(unit, limit = unit.move) {
    const distances = new Map([[tileIndex(unit.x, unit.y), 0]]);
    const queue = [{ x: unit.x, y: unit.y }];
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length) {
      const current = queue.shift();
      const currentDistance = distances.get(tileIndex(current.x, current.y));
      if (currentDistance >= limit) continue;
      for (const [dx, dy] of directions) {
        const x = current.x + dx, y = current.y + dy, index = tileIndex(x, y);
        if (!walkable(x, y) || distances.has(index)) continue;
        distances.set(index, currentDistance + 1);
        queue.push({ x, y });
      }
    }
    distances.delete(tileIndex(unit.x, unit.y));
    return new Set(distances.keys());
  }

  function log(message) {
    battle.log.push(message);
    battle.log = battle.log.slice(-7);
  }
  function damage(target, amount) {
    target.hp = Math.max(0, target.hp - amount);
    if (target.hp === 0) {
      log(`${target.name} wurde besiegt.`);
      if (target.team === "ally") battle.message = `${target.name} ist gefallen!`;
    }
  }
  function checkResult() {
    if (living("enemy").length === 0) {
      battle.result = "victory";
      if (!save.completed.includes(battle.missionIndex)) save.completed.push(battle.missionIndex);
      save.unlocked = Math.min(MISSIONS.length - 1, Math.max(save.unlocked, battle.missionIndex + 1));
      persistSave();
      return true;
    }
    if (living("ally").length === 0) {
      battle.result = "defeat";
      return true;
    }
    return false;
  }

  function doAttack(attacker, target, amount = attacker.attack) {
    damage(target, amount);
    log(`${attacker.name} trifft ${target.name} für ${amount} Schaden.`);
    battle.message = `${attacker.name} fügt ${target.name} ${amount} Schaden zu.`;
    attacker.acted = true;
    battle.attackMode = false;
    battle.abilityMode = false;
    checkResult();
    renderBattle();
  }

  function useAbility() {
    const hero = selectedUnit();
    if (!hero || hero.team !== "ally" || hero.hp <= 0 || hero.abilityUsed || battle.turn !== "ally") return;
    const targets = living("enemy");
    if (hero.id === "knight") {
      const hit = targets.filter((enemy) => distance(hero, enemy) <= 1);
      if (!hit.length) {
        battle.message = "Schildwall benötigt einen Gegner direkt neben Aldric.";
        renderBattle();
        return;
      }
      hit.forEach((enemy) => damage(enemy, 4));
      log(`Aldric setzt Schildwall gegen ${hit.length} ${hit.length === 1 ? "Gegner" : "Gegner"} ein.`);
      battle.message = `Schildwall trifft ${hit.length} ${hit.length === 1 ? "Gegner" : "Gegner"} für 4 Schaden.`;
      hero.abilityUsed = true;
      hero.acted = true;
      checkResult();
      renderBattle();
      return;
    }
    battle.abilityMode = true;
    battle.attackMode = false;
    battle.message = hero.id === "ranger" ? "Wähle einen Gegner innerhalb von 4 Feldern für Durchdringenden Schuss." : "Wähle ein Ziel innerhalb von 3 Feldern für Glutstoß.";
    renderBattle();
  }

  function activateAbilityTarget(hero, target) {
    if (hero.id === "ranger") {
      if (distance(hero, target) > 4) { battle.message = "Dieses Ziel liegt außerhalb der Reichweite von Durchdringendem Schuss (4 Felder)."; renderBattle(); return; }
      damage(target, 7);
      log(`Mira setzt Durchdringenden Schuss gegen ${target.name} ein und verursacht 7 Schaden.`);
      battle.message = `Durchdringender Schuss trifft ${target.name} für 7 Schaden.`;
    } else {
      if (distance(hero, target) > 3) { battle.message = "Dieses Ziel liegt außerhalb der Reichweite von Glutstoß (3 Felder)."; renderBattle(); return; }
      const hit = living("enemy").filter((enemy) => distance(target, enemy) <= 1);
      hit.forEach((enemy) => damage(enemy, 5));
      log(`Sorens Glutstoß trifft ${hit.length} ${hit.length === 1 ? "Gegner" : "Gegner"}.`);
      battle.message = `Glutstoß trifft ${hit.length} ${hit.length === 1 ? "Gegner" : "Gegner"} für 5 Schaden.`;
    }
    hero.acted = true;
    hero.abilityUsed = true;
    battle.abilityMode = false;
    checkResult();
    renderBattle();
  }

  function onTileClick(x, y) {
    if (battle.turn !== "ally" || battle.result) return;
    const occupant = unitAt(x, y);
    const hero = selectedUnit();
    if (occupant?.team === "ally") {
      battle.selectedId = occupant.id;
      battle.attackMode = false;
      battle.abilityMode = false;
      battle.message = occupant.hp <= 0 ? `${occupant.name} ist gefallen.` : occupant.moved && occupant.acted ? `${occupant.name} hat in dieser Runde bereits gehandelt.` : `${occupant.name}: bewege dich höchstens ${occupant.move} Felder und greife dann an.`;
      renderBattle();
      return;
    }
    if (occupant?.team === "enemy") {
      if (!hero || hero.hp <= 0 || hero.acted) return;
      if (battle.abilityMode) return activateAbilityTarget(hero, occupant);
      if (battle.attackMode || (!battle.abilityMode && distance(hero, occupant) <= hero.range)) {
        if (distance(hero, occupant) > hero.range) { battle.message = `${occupant.name} befindet sich außerhalb von ${hero.name}s Angriffsreichweite.`; renderBattle(); return; }
        doAttack(hero, occupant);
      } else {
        battle.message = `${occupant.name} befindet sich außerhalb der Angriffsreichweite. Bewege dich zuerst näher heran.`;
        renderBattle();
      }
      return;
    }
    if (!hero || hero.team !== "ally" || hero.hp <= 0 || hero.moved || !walkable(x, y)) return;
    if (!reachable(hero).has(tileIndex(x, y))) return;
    hero.x = x;
    hero.y = y;
    hero.moved = true;
    battle.message = `${hero.name} hat sich bewegt. Greife einen Gegner in Reichweite an oder nutze die Fähigkeit.`;
    log(`${hero.name} nimmt Position.`);
    renderBattle();
  }

  function allyEndTurn() {
    if (battle.turn !== "ally" || battle.result) return;
    battle.turn = "enemy";
    battle.selectedId = null;
    battle.message = "Die Gegner sind am Zug.";
    renderBattle();
    window.setTimeout(enemyTurn, 450);
  }

  function enemyTurn() {
    if (!battle || battle.turn !== "enemy" || battle.result) return;
    const enemies = living("enemy");
    for (const enemy of enemies) {
      if (battle.result) break;
      const heroes = living("ally");
      if (!heroes.length) break;
      let target = heroes.slice().sort((a, b) => {
        if (enemy.type === "archer") return a.hp - b.hp || distance(enemy, a) - distance(enemy, b);
        if (enemy.type === "brute") return b.hp - a.hp || distance(enemy, a) - distance(enemy, b);
        return distance(enemy, a) - distance(enemy, b);
      })[0];
      if (distance(enemy, target) > enemy.range) {
        const reachableTiles = reachable(enemy, enemy.move);
        const options = [...reachableTiles].map((index) => tilePos(index));
        options.sort((a, b) => {
          const closestA = Math.min(...heroes.map((hero) => distance(a, hero)));
          const closestB = Math.min(...heroes.map((hero) => distance(b, hero)));
          return closestA - closestB || tileIndex(a.x, a.y) - tileIndex(b.x, b.y);
        });
        if (options.length) {
          enemy.x = options[0].x;
          enemy.y = options[0].y;
          log(`${enemy.name} rückt vor.`);
        }
      }
      target = living("ally").slice().sort((a, b) => {
        if (enemy.type === "archer") return a.hp - b.hp || distance(enemy, a) - distance(enemy, b);
        if (enemy.type === "brute") return b.hp - a.hp || distance(enemy, a) - distance(enemy, b);
        return distance(enemy, a) - distance(enemy, b);
      })[0];
      if (target && distance(enemy, target) <= enemy.range) {
        damage(target, enemy.attack);
        log(`${enemy.name} trifft ${target.name} für ${enemy.attack} Schaden.`);
      }
      checkResult();
    }
    if (!battle.result) {
      battle.turn = "ally";
      battle.turnNumber += 1;
      for (const unit of living("ally")) {
        unit.moved = false;
        unit.acted = false;
        unit.abilityUsed = false;
      }
      battle.message = "Deine Gruppe ist bereit. Wähle einen Helden.";
    }
    renderBattle();
  }

  function renderBattle() {
    if (!battle) return;
    const mission = MISSIONS[battle.missionIndex];
    const hero = selectedUnit();
    const reachableTiles = hero && hero.team === "ally" && hero.hp > 0 && !hero.moved && battle.turn === "ally" ? reachable(hero) : new Set();
    const tiles = [];
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const index = tileIndex(x, y);
        const occupant = unitAt(x, y);
        const terrain = terrainAt(x, y);
        const isTarget = occupant?.team === "enemy" && hero?.hp > 0 && !hero.acted &&
          (battle.abilityMode ? distance(hero, occupant) <= (hero.id === "ranger" ? 4 : 3) : battle.attackMode ? distance(hero, occupant) <= hero.range : false);
        const classes = ["tile", terrain, terrain === "blocked" || terrain === "water" ? "blocked" : "",
          reachableTiles.has(index) ? "reachable" : "", isTarget ? "targetable" : "",
          occupant?.id === battle.selectedId ? "selected" : ""].filter(Boolean).join(" ");
        let terrainIcon = terrain === "forest" ? "♣" : terrain === "ruins" ? "⌂" : terrain === "water" ? "≈" : "";
        let unitMarkup = "";
        if (occupant) {
          const enemyClass = occupant.team === "enemy" ? "enemy" : "";
          const factionClass = occupant.team === "enemy" ? `army-${battle.missionIndex}` : "";
          const unitType = occupant.team === "enemy" ? `type-${occupant.type}` : "";
          const miniatureCount = occupant.team === "enemy" && occupant.type === "brute" ? 2 : 3;
          unitMarkup = `<span class="unit-base ${enemyClass} ${factionClass} ${unitType} ${occupant.hp <= 0 ? "down" : ""}" title="${occupant.name}" aria-label="${occupant.name}">
              <span class="base-rim"></span>
              <span class="miniature-line">${Array.from({ length: miniatureCount }, () => `<span class="miniature">${occupant.icon}</span>`).join("")}</span>
            </span>
            <span class="health-track ${enemyClass}"><span class="health-fill" style="width:${Math.max(0, occupant.hp / occupant.maxHp * 100)}%"></span></span>`;
        }
        const terrainLabel = { forest: "Wald", ruins: "Ruinen", water: "Wasser", blocked: "Blockiert" }[terrain];
        const coordinate = `${String.fromCharCode(65 + x)}${y + 1}`;
        tiles.push(`<button class="${classes}" data-x="${x}" data-y="${y}" aria-label="${occupant ? occupant.name + ", " + occupant.hp + " Lebenspunkte" : `Feld ${coordinate}${terrainLabel ? ", " + terrainLabel : ""}`}"><span class="tile-coordinate">${coordinate}</span>${terrainIcon ? `<span class="terrain-icon" aria-hidden="true">${terrainIcon}</span>` : ""}${unitMarkup}</button>`);
      }
    }
    const phase = battle.turn === "ally" ? "Du bist am Zug" : "Gegner sind am Zug";
    const playerRoster = HEROES.map((template) => {
      const unit = battle.party.find((item) => item.id === template.id);
      const unavailable = unit.hp <= 0 || battle.turn !== "ally";
      return `<button class="roster-unit ${unit.id === battle.selectedId ? "active" : ""}" data-hero="${unit.id}" ${unavailable ? "disabled" : ""}>
        <span class="roster-icon">${unit.icon}</span><span class="roster-detail"><span class="roster-name">${unit.name} · ${unit.role}</span><span class="roster-meta">${unit.hp}/${unit.maxHp} LP · ${unit.moved ? "bewegt" : "bereit"} · ${unit.acted ? "gehandelt" : "kann handeln"}</span></span>
        <span class="status-dot ${unit.moved && unit.acted ? "spent" : ""}" aria-hidden="true"></span></button>`;
    }).join("");
    const buttonCanAct = hero && hero.team === "ally" && hero.hp > 0 && !hero.acted && battle.turn === "ally";
    app.innerHTML = `
      <header class="topbar"><div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><div><div class="brand-name">Aschenfall-Taktik</div><div class="brand-sub">Eine Fantasie-Kampagne</div></div></div>
        <button class="button button-quiet" data-campaign>← Kampagne</button></header>
      <div class="battle-header"><div><div class="eyebrow">Mission 0${battle.missionIndex + 1} · ${mission.region}</div><h1>${mission.title}</h1><p class="muted">${mission.briefing}</p></div><div class="enemy-army"><span>Gegnerarmee</span><strong>${mission.army}</strong></div></div>
      <div class="battle-layout">
        <section><div class="board-wrap"><div class="board" role="grid" aria-label="Schlachtfeld">${tiles.join("")}</div>
          <div class="board-hint">
            <span>${battle.abilityMode ? "Wähle einen markierten Gegner für deine Fähigkeit." : battle.attackMode ? "Wähle einen markierten Gegner zum Angriff." : "Feldübersicht"}</span>
            <div class="board-legend" aria-label="Legende">
              <span class="legend-item"><span class="legend-swatch move"></span>Bewegung</span>
              <span class="legend-item"><span class="legend-swatch target"></span>Ziel</span>
              <span class="legend-item"><span class="legend-swatch water"></span>Wasser</span>
              <span class="legend-item"><span class="legend-swatch blocked"></span>Blockiert</span>
            </div>
          </div>
        </div></section>
        <aside class="side-panel">
          <section class="info-card">
            <div class="turn-banner ${battle.turn === "enemy" ? "enemy-turn" : ""}"><span>${phase}</span><span class="turn-number">Runde ${battle.turnNumber}</span></div>
            <ul class="objectives"><li>Besiege alle ${living("enemy").length} verbleibenden Gegner.</li><li>Halte mindestens einen Helden am Leben.</li></ul>
            <p class="battle-message" aria-live="polite">${battle.message}</p>
          </section>
          <section class="info-card">
            <h3>Deine Gruppe</h3><div class="roster">${playerRoster}</div>
            ${hero ? `<div class="selected-detail"><h3>${hero.name} · ${hero.role}</h3><p>${hero.ability}: ${hero.abilityText}<br>Angriff ${hero.attack} · Reichweite ${hero.range} · Bewegung ${hero.move}</p></div>` : `<div class="selected-detail"><p>Wähle einen Helden aus, um seine Werte und Fähigkeiten anzusehen.</p></div>`}
            <div class="action-row">
              <button class="button ${battle.attackMode ? "button-primary" : ""}" data-attack ${buttonCanAct && !hero.acted ? "" : "disabled"}>⚔ Angriff</button>
              <button class="button ${battle.abilityMode ? "button-primary" : ""}" data-ability ${buttonCanAct && !hero.abilityUsed ? "" : "disabled"}>✦ Fähigkeit</button>
            </div>
            <button class="button button-primary full-width" data-end-turn ${battle.turn === "ally" && !battle.result ? "" : "disabled"}>Runde beenden →</button>
          </section>
          <section class="info-card"><h3>Kampfprotokoll</h3><ul class="log-list">${battle.log.slice().reverse().map((entry) => `<li>${entry}</li>`).join("")}</ul></section>
        </aside>
      </div>
      <footer class="screen-footer"><span>Bewege einen Helden und greife dann an oder nutze seine Fähigkeit. Jede Aktion ist einmal pro Runde möglich.</span><span>Fortschritt wird automatisch gespeichert</span></footer>
      ${battle.result ? resultOverlay() : ""}`;

    app.querySelectorAll(".tile").forEach((tile) => tile.addEventListener("click", () => onTileClick(Number(tile.dataset.x), Number(tile.dataset.y))));
    app.querySelectorAll("[data-hero]").forEach((button) => button.addEventListener("click", () => onTileClick(...(() => {
      const unit = battle.party.find((item) => item.id === button.dataset.hero);
      return [unit.x, unit.y];
    })())));
    app.querySelector("[data-attack]")?.addEventListener("click", () => {
      battle.attackMode = true;
      battle.abilityMode = false;
      battle.message = `Wähle einen Gegner innerhalb von ${hero.range} ${hero.range === 1 ? "Feld" : "Feldern"}.`;
      renderBattle();
    });
    app.querySelector("[data-ability]")?.addEventListener("click", useAbility);
    app.querySelector("[data-end-turn]")?.addEventListener("click", allyEndTurn);
    app.querySelector("[data-campaign]")?.addEventListener("click", renderCampaign);
    app.querySelector("[data-next]")?.addEventListener("click", () => {
      if (battle.missionIndex + 1 < MISSIONS.length && battle.missionIndex + 1 <= save.unlocked) startMission(battle.missionIndex + 1);
      else renderCampaign();
    });
    app.querySelector("[data-retry]")?.addEventListener("click", () => startMission(battle.missionIndex));
  }

  function resultOverlay() {
    const victory = battle.result === "victory";
    const lastMission = battle.missionIndex === MISSIONS.length - 1;
    return `<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="result-title"><div class="result-card">
      <div class="result-icon">${victory ? "🏆" : "🕯️"}</div>
      <div class="eyebrow">${victory ? "Schlacht gewonnen" : "Gruppe besiegt"}</div>
      <h2 id="result-title">${victory ? (lastMission ? "Das Reich ist gerettet." : "Sieg!") : "Die Dunkelheit triumphiert."}</h2>
      <p>${victory ? (lastMission ? "Der Aschenfürst ist gefallen und die lange Nacht ist vorbei. Eure Kampagne ist abgeschlossen." : "Eure Gruppe steht siegreich da. Das nächste Kapitel der Kampagne ist nun freigeschaltet.") : "Eure Helden sind gefallen, doch die Kampagne ist nicht vorbei. Neu formieren und die Mission erneut versuchen."}</p>
      <button class="button button-primary" data-next>${victory && !lastMission ? "Zur nächsten Mission →" : victory ? "Zur Kampagne" : "Mission erneut versuchen"}</button>
      ${victory && !lastMission ? '<button class="button button-quiet" data-campaign>Zur Kampagne</button>' : ""}
    </div></div>`;
  }

  renderCampaign();
})();
