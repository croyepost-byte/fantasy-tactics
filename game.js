(() => {
  "use strict";

  const MAP_WIDTH = 8;
  const MAP_HEIGHT = 6;
  const SAVE_KEY = "ashenfall-tactics-save";
  const HEROES = [
    { id: "knight", name: "Aldric", role: "Hüter", icon: "🛡️", hp: 18, move: 3, range: 1, attack: 5, ability: "Schildwall", abilityText: "Rüstet euch und fügt jedem angrenzenden Gegner 4 Schadenspunkte zu." },
    { id: "ranger", name: "Mira", role: "Waldläuferin", icon: "🏹", hp: 13, move: 4, range: 3, attack: 4, ability: "Durchdringender Schuss", abilityText: "Feuert einen gezielten Schuss auf einen Gegner innerhalb von 4 Einheiten ab und verursacht 7 Schaden." },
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
    const party = HEROES.map((hero, index) => ({ ...hero, team: "ally", x: index === 2 ? 1.5 : 0.5, y: [1.5, 3.5, 5.5][index], maxHp: hero.hp, moved: false, acted: false, abilityUsed: false }));
    const foes = mission.enemies.map((enemy, index) => ({ ...enemy, id: `enemy-${index}`, team: "enemy", x: enemy.x + 0.5, y: enemy.y + 0.5, maxHp: enemy.hp, moved: false, acted: false }));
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
    return battle.party.find((unit) => unit.hp > 0 && distance(unit, { x, y }) <= 0.38);
  }
  function selectedUnit() {
    return battle.party.find((unit) => unit.id === battle.selectedId);
  }
  function terrainFeatureCenter(index) {
    return {
      x: (index % MAP_WIDTH) + 0.5 + ((index * 37 % 27) - 13) / 100,
      y: Math.floor(index / MAP_WIDTH) + 0.5 + ((index * 53 % 25) - 12) / 100,
    };
  }
  function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function inBounds(x, y) { return x >= 0.25 && x <= MAP_WIDTH - 0.25 && y >= 0.25 && y <= MAP_HEIGHT - 0.25; }
  function missionTerrain() { return MISSIONS[battle.missionIndex].terrain; }
  function withinFeatures(indices = [], x, y, radiusX, radiusY) {
    return indices.some((index) => {
      const center = terrainFeatureCenter(index);
      const variation = 0.9 + (index * 11 % 19) / 100;
      return ((x - center.x) / (radiusX * variation)) ** 2 + ((y - center.y) / (radiusY * variation)) ** 2 < 1;
    });
  }
  function terrainAt(x, y) {
    if (!inBounds(x, y)) return "blocked";
    const terrain = missionTerrain();
    if (withinFeatures(terrain.blocked, x, y, 0.37, 0.38)) return "blocked";
    if (withinFeatures(terrain.water, x, y, 0.46, 0.31)) return "water";
    if (withinFeatures(terrain.forest, x, y, 0.48, 0.45)) return "forest";
    if (withinFeatures(terrain.ruins, x, y, 0.4, 0.34)) return "ruins";
    return "";
  }
  function canMoveTo(unit, x, y) {
    if (!inBounds(x, y) || distance(unit, { x, y }) > unit.move + 0.001 || ["blocked", "water"].includes(terrainAt(x, y))) return false;
    const steps = Math.ceil(distance(unit, { x, y }) * 12);
    for (let step = 1; step <= steps; step += 1) {
      const progress = step / steps;
      const point = { x: unit.x + (x - unit.x) * progress, y: unit.y + (y - unit.y) * progress };
      if (["blocked", "water"].includes(terrainAt(point.x, point.y))) return false;
      if (battle.party.some((other) => other !== unit && other.hp > 0 && distance(other, point) < 0.48)) return false;
    }
    return true;
  }

  function selectUnit(unit) {
    if (!unit || unit.team !== "ally" || unit.hp <= 0 || battle.turn !== "ally") return;
    battle.selectedId = unit.id;
    battle.attackMode = false;
    battle.abilityMode = false;
    battle.message = unit.moved && unit.acted
      ? `${unit.name} hat in dieser Runde bereits gehandelt.`
      : `${unit.name}: bewege dich frei bis zu ${unit.move} Einheiten und greife dann an.`;
    renderBattle();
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
    battle.message = hero.id === "ranger" ? "Wähle einen Gegner innerhalb von 4 Einheiten für Durchdringenden Schuss." : "Wähle ein Ziel innerhalb von 3 Einheiten für Glutstoß.";
    renderBattle();
  }

  function activateAbilityTarget(hero, target) {
    if (hero.id === "ranger") {
      if (distance(hero, target) > 4) { battle.message = "Dieses Ziel liegt außerhalb der Reichweite von Durchdringendem Schuss (4 Einheiten)."; renderBattle(); return; }
      damage(target, 7);
      log(`Mira setzt Durchdringenden Schuss gegen ${target.name} ein und verursacht 7 Schaden.`);
      battle.message = `Durchdringender Schuss trifft ${target.name} für 7 Schaden.`;
    } else {
      if (distance(hero, target) > 3) { battle.message = "Dieses Ziel liegt außerhalb der Reichweite von Glutstoß (3 Einheiten)."; renderBattle(); return; }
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

  function onMapClick(x, y) {
    if (battle.turn !== "ally" || battle.result) return;
    const occupant = unitAt(x, y);
    const hero = selectedUnit();
    if (occupant?.team === "ally") {
      selectUnit(occupant);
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
    if (!hero || hero.team !== "ally" || hero.hp <= 0 || hero.moved) return;
    if (distance(hero, { x, y }) > hero.move + 0.001) {
      battle.message = `Dieses Ziel ist weiter als ${hero.move} Einheiten entfernt.`;
      renderBattle();
      return;
    }
    if (!canMoveTo(hero, x, y)) {
      battle.message = "Der Weg ist durch Gelände oder eine andere Figur versperrt.";
      renderBattle();
      return;
    }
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
        const angleToTarget = Math.atan2(target.y - enemy.y, target.x - enemy.x);
        const options = [];
        for (const angleOffset of [0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35, Math.PI]) {
          const angle = angleToTarget + angleOffset;
          for (let step = enemy.move; step >= 0.5; step -= 0.5) {
            const point = { x: enemy.x + Math.cos(angle) * step, y: enemy.y + Math.sin(angle) * step };
            if (canMoveTo(enemy, point.x, point.y)) options.push(point);
          }
        }
        options.sort((a, b) => {
          const distanceA = Math.min(...heroes.map((hero) => distance(a, hero)));
          const distanceB = Math.min(...heroes.map((hero) => distance(b, hero)));
          return distanceA - distanceB;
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

  function terrainMarkup() {
    const terrain = missionTerrain();
    const elements = [];
    for (let index = 0; index < MAP_WIDTH * MAP_HEIGHT; index += 1) {
      const center = terrainFeatureCenter(index);
      const x = center.x * 100;
      const y = center.y * 100;
      const jitter = 0;
      if (terrain.blocked.includes(index)) {
        elements.push(`<g class="terrain-rock" transform="translate(${x + jitter} ${y})"><ellipse cx="0" cy="17" rx="37" ry="13"/><path d="M-31 8l8-25 15-14 18 5 20 24-4 20-44 5z"/><path class="rock-light" d="M-23 5l7-19 13-10 9 4-10 24z"/></g>`);
      } else if (terrain.water?.includes(index)) {
        elements.push(`<g class="terrain-water" transform="translate(${x + jitter} ${y})"><path d="M-48-4Q-38-31-10-27T30-31Q52-17 43 5T13 27Q-8 34-29 22T-48-4Z"/><path class="water-ripple" d="M-25-5q15-9 31 0t27 0M-16 9q13-7 26 0"/></g>`);
      } else if (terrain.forest.includes(index)) {
        elements.push(`<g class="terrain-forest" transform="translate(${x + jitter} ${y})"><ellipse class="forest-floor" cx="0" cy="19" rx="45" ry="17"/><g transform="translate(-19 4)"><path class="tree-trunk" d="M-3 10h6v19h-6z"/><path class="tree-leaf" d="M0-30l-20 31h13l-17 20h48L7 1h13z"/></g><g transform="translate(18 -4) scale(.82)"><path class="tree-trunk" d="M-3 10h6v19h-6z"/><path class="tree-leaf" d="M0-30l-20 31h13l-17 20h48L7 1h13z"/></g><g transform="translate(1 -15) scale(.64)"><path class="tree-trunk" d="M-3 10h6v19h-6z"/><path class="tree-leaf" d="M0-30l-20 31h13l-17 20h48L7 1h13z"/></g></g>`);
      } else if (terrain.ruins?.includes(index)) {
        elements.push(`<g class="terrain-ruins" transform="translate(${x + jitter} ${y})"><path d="M-41 22h80v8h-80zM-32-15h25v7h-25zM-3-15h31v7h-31zM-32-5h10v24h-10zM17-5h11v24h-11z"/><path class="ruin-light" d="M-30-14h20v3h-20zM0-14h24v3h-24zM-30 0h4v16h-4zM19 0h4v16h-4z"/></g>`);
      }
    }
    return elements.join("");
  }

  function sceneryMarkup() {
    const elements = [];
    for (let index = 0; index < 92; index += 1) {
      const x = (index * 83 + 47) % 800;
      const y = (index * 137 + 29) % 600;
      const angle = (index * 43) % 360;
      if (index % 11 === 0) {
        elements.push(`<g class="scattered-rock" transform="translate(${x} ${y}) rotate(${angle})"><ellipse cx="3" cy="5" rx="8" ry="4"/><path d="M-7 4l3-9 8-3 7 7-2 8z"/></g>`);
      } else if (index % 7 === 0) {
        elements.push(`<g class="scattered-flowers" transform="translate(${x} ${y})"><circle cx="-5" cy="0" r="2"/><circle cx="1" cy="-4" r="2"/><circle cx="6" cy="2" r="2"/></g>`);
      } else {
        elements.push(`<g class="grass-clump" transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 6l-4-13M0 6l1-16M0 6l7-12M0 6l-9-7M0 6l10-5"/></g>`);
      }
    }
    return elements.join("");
  }

  function unitMarkup(unit) {
    const selected = unit.id === battle.selectedId;
    const enemy = unit.team === "enemy";
    const inRange = enemy && selectedUnit()?.hp > 0 && !selectedUnit().acted &&
      distance(selectedUnit(), unit) <= (battle.abilityMode ? (selectedUnit().id === "ranger" ? 4 : 3) : selectedUnit().range);
    const hpWidth = 52 * Math.max(0, unit.hp / unit.maxHp);
    const label = `${unit.name}, ${unit.hp} von ${unit.maxHp} Lebenspunkten`;
    const miniatureMarkup = enemy
      ? `<g class="miniature-group">
          <g transform="translate(-13 1) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l3 16h-20z"/><path d="M-8 2l-8 12M8 2l8 12"/></g>
          <g transform="translate(13 1) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l3 16h-20z"/><path d="M-8 2l-8 12M8 2l8 12"/></g>
          <g transform="translate(0 -10) scale(.86)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l3 16h-20z"/><path d="M-9 1l-10 9M9 1l10 9"/></g>
        </g>`
      : unit.id === "knight"
        ? `<g class="miniature-group"><g transform="translate(-12 2) scale(.78)"><circle cy="-8" r="5"/><path d="M-9 0q9-6 18 0l4 16h-26z"/><path d="M-8 2l-12 9"/></g><g transform="translate(12 2) scale(.78)"><circle cy="-8" r="5"/><path d="M-9 0q9-6 18 0l4 16h-26z"/><path d="M8 2l12 9"/></g><g transform="translate(0 -10) scale(.9)"><circle cy="-8" r="5"/><path d="M-9 0q9-6 18 0l4 16h-26z"/><path d="M-12 2l-10 13M12 2l10-5"/></g></g>`
        : unit.id === "ranger"
          ? `<g class="miniature-group"><g transform="translate(-12 3) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M8-2l13 13"/></g><g transform="translate(12 3) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M8-2l13 13"/></g><g transform="translate(0 -10) scale(.9)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M9-2q11 8 0 20"/></g></g>`
          : `<g class="miniature-group"><g transform="translate(-12 3) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M8-3l10-9"/></g><g transform="translate(12 3) scale(.78)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M8-3l10-9"/></g><g transform="translate(0 -10) scale(.9)"><circle cy="-8" r="5"/><path d="M-7 0q7-5 14 0l4 16h-22z"/><path d="M10-4l8-10M-10-2l-8-8"/></g></g>`;
    return `<g class="map-unit ${enemy ? "enemy" : "ally"} ${selected ? "selected" : ""} ${inRange ? "in-range" : ""} ${unit.hp <= 0 ? "down" : ""}" data-map-unit="${unit.id}" data-x="${unit.x}" data-y="${unit.y}" tabindex="0" role="button" aria-label="${label}" transform="translate(${unit.x * 100} ${unit.y * 100})">
      <title>${label}</title>
      <circle class="unit-shadow" cy="9" r="32"/>
      ${selected ? '<circle class="selection-ring" r="39"/>' : ""}
      ${inRange ? '<circle class="target-ring" r="39"/>' : ""}
      <circle class="unit-base-circle" r="29"/>
      <circle class="unit-rim" r="24"/>
      ${miniatureMarkup}
      <rect class="hp-label-bg" x="-31" y="-47" width="62" height="17" rx="3"/>
      <text class="hp-label" y="-35">${unit.hp}/${unit.maxHp} LP</text>
      <rect class="hp-bar-bg" x="-29" y="35" width="58" height="6" rx="3"/>
      <rect class="hp-bar-fill" x="-29" y="35" width="${hpWidth}" height="6" rx="3"/>
    </g>`;
  }

  function renderBattle() {
    if (!battle) return;
    const mission = MISSIONS[battle.missionIndex];
    const hero = selectedUnit();
    const canMove = hero && hero.team === "ally" && hero.hp > 0 && !hero.moved && battle.turn === "ally";
    const rangeRadius = hero ? (battle.abilityMode ? (hero.id === "ranger" ? 4 : 3) : hero.range) * 100 : 0;
    const reachRing = canMove ? `<circle class="move-range" cx="${hero.x * 100}" cy="${hero.y * 100}" r="${hero.move * 100}"/>` : "";
    const attackRing = hero && hero.hp > 0 && !hero.acted && battle.turn === "ally"
      ? `<circle class="${battle.abilityMode ? "ability-range" : "attack-range"}" cx="${hero.x * 100}" cy="${hero.y * 100}" r="${rangeRadius}"/>`
      : "";
    const units = battle.party.filter((unit) => unit.hp > 0).map(unitMarkup).join("");
    const phase = battle.turn === "ally" ? "Du bist am Zug" : "Gegner sind am Zug";
    const playerRoster = HEROES.map((template) => {
      const unit = battle.party.find((item) => item.id === template.id);
      const unavailable = unit.hp <= 0 || battle.turn !== "ally";
      return `<button class="roster-unit ${unit.id === battle.selectedId ? "active" : ""}" data-hero="${unit.id}" ${unavailable ? "disabled" : ""}>
        <span class="roster-icon">${unit.icon}</span><span class="roster-detail"><span class="roster-name">${unit.name} · ${unit.role}</span><span class="roster-meta">${unit.hp}/${unit.maxHp} LP · ${unit.moved ? "bewegt" : "bereit"} · ${unit.acted ? "gehandelt" : "kann handeln"}</span></span>
        <span class="status-dot ${unit.moved && unit.acted ? "spent" : ""}" aria-hidden="true"></span></button>`;
    }).join("");
    const enemyRoster = living("enemy").map((unit) => `
      <div class="enemy-unit">
        <span class="enemy-icon" aria-hidden="true">${unit.icon}</span>
        <span class="enemy-detail"><strong>${unit.name}</strong><small>${unit.hp}/${unit.maxHp} LP · Angriff ${unit.attack} · Reichweite ${unit.range} Einheiten</small></span>
      </div>`).join("");
    const buttonCanAct = hero && hero.team === "ally" && hero.hp > 0 && !hero.acted && battle.turn === "ally";
    app.innerHTML = `
      <header class="topbar"><div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><div><div class="brand-name">Aschenfall-Taktik</div><div class="brand-sub">Eine Fantasie-Kampagne</div></div></div>
        <button class="button button-quiet" data-campaign>← Kampagne</button></header>
      <div class="battle-header"><div><div class="eyebrow">Mission 0${battle.missionIndex + 1} · ${mission.region}</div><h1>${mission.title}</h1><p class="muted">${mission.briefing}</p></div><div class="enemy-army"><span>Gegnerarmee</span><strong>${mission.army}</strong></div></div>
      <div class="battle-layout">
        <section><div class="board-wrap"><svg class="battle-map" viewBox="0 0 800 600" role="application" aria-label="Freies Schlachtfeld. Klicke auf eine Figur zum Auswählen und auf den Boden zum Bewegen.">
          <defs>
            <linearGradient id="meadow" x2="0.9" y2="1"><stop stop-color="#65714f"/><stop offset=".5" stop-color="#4b6042"/><stop offset="1" stop-color="#354a37"/></linearGradient>
            <linearGradient id="waterfall" x2="0" y2="1"><stop stop-color="#547d83"/><stop offset="1" stop-color="#31575e"/></linearGradient>
            <filter id="soft-shadow" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="5"/></filter>
          </defs>
          <rect width="800" height="600" fill="url(#meadow)"/>
          <path class="map-path-shadow" d="M-20 464C145 390 181 478 325 408S542 310 820 346"/>
          <path class="map-path" d="M-20 464C145 390 181 478 325 408S542 310 820 346"/>
          <g class="meadow-texture">${Array.from({ length: 110 }, (_, index) => {
            const x = (index * 97 + 31) % 800, y = (index * 67 + 19) % 600;
            const radius = (index % 3) + 1;
            return `<circle cx="${x}" cy="${y}" r="${radius}" opacity="${index % 2 ? ".10" : ".06"}"/>`;
          }).join("")}</g>
          ${sceneryMarkup()}
          ${terrainMarkup()}
          ${reachRing}${attackRing}${units}
        </svg>
          <div class="board-hint">
            <span>${battle.abilityMode ? "Wähle einen markierten Gegner für deine Fähigkeit." : battle.attackMode ? "Wähle einen Gegner zum Angriff oder einen freien Punkt zum Bewegen." : "Wähle eine Figur, dann einen freien Punkt im grünen Bewegungsradius."}</span>
            <div class="board-legend" aria-label="Legende">
              <span class="legend-item"><span class="legend-swatch move"></span>Bewegung</span>
              <span class="legend-item"><span class="legend-swatch target"></span>Angriffsreichweite</span>
              <span class="legend-item"><span class="legend-swatch forest"></span>Wald</span>
              <span class="legend-item"><span class="legend-swatch water"></span>Wasser</span>
              <span class="legend-item"><span class="legend-swatch blocked"></span>Ruinen / Felsen</span>
            </div>
          </div>
        </div></section>
        <aside class="side-panel">
          <section class="info-card">
            <div class="turn-banner ${battle.turn === "enemy" ? "enemy-turn" : ""}"><span>${phase}</span><span class="turn-number">Runde ${battle.turnNumber}</span></div>
            <ul class="objectives"><li>Besiege alle ${living("enemy").length} verbleibenden Gegner.</li><li>Halte mindestens einen Helden am Leben.</li></ul>
            <p class="battle-message" aria-live="polite">${battle.message}</p>
          </section>
          <section class="info-card enemy-roster-card">
            <h3>Gegner</h3><div class="enemy-roster">${enemyRoster}</div>
          </section>
          <section class="info-card">
            <h3>Deine Gruppe</h3><div class="roster">${playerRoster}</div>
            ${hero ? `<div class="selected-detail"><h3>${hero.name} · ${hero.role}</h3><p>${hero.hp}/${hero.maxHp} LP · Angriff ${hero.attack} · Reichweite ${hero.range} Einheiten · Bewegung ${hero.move} Einheiten<br>${hero.ability}: ${hero.abilityText}</p></div>` : `<div class="selected-detail"><p>Wähle einen Helden aus, um seine Werte und Fähigkeiten anzusehen.</p></div>`}
            <div class="action-row">
              <button class="button ${battle.attackMode ? "button-primary" : ""}" data-attack ${buttonCanAct && !hero.acted ? "" : "disabled"}>⚔ Angriff</button>
              <button class="button ${battle.abilityMode ? "button-primary" : ""}" data-ability ${buttonCanAct && !hero.abilityUsed ? "" : "disabled"}>✦ Fähigkeit</button>
            </div>
            <button class="button button-primary full-width" data-end-turn ${battle.turn === "ally" && !battle.result ? "" : "disabled"}>Runde beenden →</button>
          </section>
          <section class="info-card"><h3>Kampfprotokoll</h3><ul class="log-list">${battle.log.slice().reverse().map((entry) => `<li>${entry}</li>`).join("")}</ul></section>
        </aside>
      </div>
      <footer class="screen-footer"><span>Bewege Figuren frei über das Gelände. Jede kann sich einmal bewegen und einmal handeln.</span><span>Fortschritt wird automatisch gespeichert</span></footer>
      ${battle.result ? resultOverlay() : ""}`;

    const map = app.querySelector(".battle-map");
    map?.addEventListener("click", (event) => {
      if (event.target.closest("[data-map-unit]")) return;
      const bounds = map.getBoundingClientRect();
      onMapClick((event.clientX - bounds.left) / bounds.width * MAP_WIDTH, (event.clientY - bounds.top) / bounds.height * MAP_HEIGHT);
    });
    app.querySelectorAll("[data-map-unit]").forEach((figure) => {
      const activate = (event) => {
        event.stopPropagation();
        onMapClick(Number(figure.dataset.x), Number(figure.dataset.y));
      };
      figure.addEventListener("click", activate);
      figure.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(event); }
      });
    });
    app.querySelectorAll("[data-hero]").forEach((button) => button.addEventListener("click", () => {
      selectUnit(battle.party.find((item) => item.id === button.dataset.hero));
    }));
    app.querySelector("[data-attack]")?.addEventListener("click", () => {
      battle.attackMode = true;
      battle.abilityMode = false;
      battle.message = `Wähle einen Gegner innerhalb von ${hero.range} Einheiten.`;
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
