(() => {
  "use strict";

  const WIDTH = 8;
  const HEIGHT = 6;
  const SAVE_KEY = "ashenfall-tactics-save";
  const HEROES = [
    { id: "knight", name: "Aldric", role: "Warden", icon: "🛡️", hp: 18, move: 3, range: 1, attack: 5, ability: "Shield Wall", abilityText: "Brace and strike every adjacent enemy for 4 damage." },
    { id: "ranger", name: "Mira", role: "Ranger", icon: "🏹", hp: 13, move: 4, range: 3, attack: 4, ability: "Piercing Shot", abilityText: "Fire a focused shot at any enemy within 4 tiles for 7 damage." },
    { id: "mage", name: "Soren", role: "Arcanist", icon: "🔮", hp: 11, move: 3, range: 3, attack: 5, ability: "Ember Burst", abilityText: "Blast a target and nearby enemies for 5 damage." },
  ];
  const MISSIONS = [
    {
      title: "The Briarwood Road", region: "Western Marches",
      briefing: "Goblins have taken the old forest road. Clear the ambush before the caravan arrives.",
      terrain: { forest: [10, 11, 18, 26, 35, 44], blocked: [20] },
      enemies: [
        { type: "goblin", name: "Briar Sneak", icon: "👺", hp: 8, move: 3, range: 1, attack: 3, x: 6, y: 1 },
        { type: "goblin", name: "Road Stalker", icon: "👺", hp: 8, move: 3, range: 1, attack: 3, x: 7, y: 3 },
        { type: "archer", name: "Thorn Shooter", icon: "🏹", hp: 7, move: 2, range: 3, attack: 3, x: 6, y: 5 },
      ],
    },
    {
      title: "The Sunken Chapel", region: "Hollowfen",
      briefing: "A forgotten chapel stirs beneath the marsh. Put its restless guardians to rest.",
      terrain: { water: [9, 10, 17, 18, 27, 28, 35, 36, 43], ruins: [20, 21, 29, 30, 38] , blocked: [21, 30] },
      enemies: [
        { type: "skeleton", name: "Chapel Guard", icon: "💀", hp: 10, move: 2, range: 1, attack: 4, x: 6, y: 0 },
        { type: "skeleton", name: "Oathbound", icon: "💀", hp: 10, move: 2, range: 1, attack: 4, x: 7, y: 3 },
        { type: "archer", name: "Bone Archer", icon: "🏹", hp: 8, move: 2, range: 3, attack: 3, x: 6, y: 5 },
        { type: "brute", name: "Grave Warden", icon: "👹", hp: 14, move: 2, range: 1, attack: 5, x: 5, y: 2 },
      ],
    },
    {
      title: "The Ashen Keep", region: "Cinder Peaks",
      briefing: "The warlock waits in the keep. Break the final host and end the Ashenfall.",
      terrain: { ruins: [10, 11, 12, 19, 20, 27, 28, 35, 36, 43], forest: [6, 15, 46], blocked: [11, 20, 28, 36] },
      enemies: [
        { type: "goblin", name: "Cinder Guard", icon: "👺", hp: 10, move: 3, range: 1, attack: 4, x: 7, y: 0 },
        { type: "brute", name: "Ash Brute", icon: "👹", hp: 16, move: 2, range: 1, attack: 5, x: 7, y: 3 },
        { type: "archer", name: "Ember Hexer", icon: "🧙", hp: 11, move: 2, range: 3, attack: 4, x: 6, y: 5 },
        { type: "skeleton", name: "Keep Sentinel", icon: "💀", hp: 12, move: 2, range: 1, attack: 4, x: 5, y: 1 },
        { type: "brute", name: "The Ashen Lord", icon: "👹", hp: 20, move: 2, range: 1, attack: 6, x: 7, y: 2 },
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
      console.warn("Could not read campaign save:", error);
    }
    return freshSave();
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (error) {
      console.warn("Could not save campaign progress:", error);
    }
  }

  function renderCampaign() {
    battle = null;
    app.innerHTML = `
      <header class="topbar">
        <div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><div><div class="brand-name">Ashenfall Tactics</div><div class="brand-sub">A fantasy campaign</div></div></div>
        <div class="eyebrow">Chapter I · The last light</div>
      </header>
      <section class="hero-panel">
        <div class="hero-copy">
          <div class="eyebrow">The realm is falling</div>
          <h1>Stand against<br>the Ashenfall.</h1>
          <p class="intro-copy">Gather your companions, command the battlefield, and push back the darkness spreading across the realm. Every move matters.</p>
          <div class="hero-actions">
            <button class="button button-primary" data-start="${save.unlocked}">${save.completed.length ? "Continue campaign" : "Begin campaign"} <span aria-hidden="true">→</span></button>
            ${save.completed.length ? '<button class="button button-quiet" data-reset>Reset progress</button>' : ""}
          </div>
        </div>
      </section>
      <section aria-labelledby="missions-title">
        <div class="section-heading"><h2 id="missions-title">Your journey</h2><span class="progress-label">${save.completed.length} of ${MISSIONS.length} missions complete</span></div>
        <div class="mission-grid">
          ${MISSIONS.map((mission, index) => {
            const isUnlocked = index <= save.unlocked;
            const complete = save.completed.includes(index);
            return `<article class="mission-card ${isUnlocked ? "" : "locked"}">
              <div class="mission-number">Mission 0${index + 1} · ${mission.region}</div>
              <h3>${mission.title}</h3><p>${mission.briefing}</p>
              <div class="mission-footer"><span class="mission-state ${isUnlocked ? "" : "locked-state"}">${complete ? "✓ Completed" : isUnlocked ? "Ready to deploy" : "🔒 Locked"}</span>
              <button class="button ${isUnlocked ? "button-primary" : ""}" data-start="${index}" ${isUnlocked ? "" : "disabled"}>${complete ? "Replay" : isUnlocked ? "Play mission" : "Locked"}</button></div>
            </article>`;
          }).join("")}
        </div>
      </section>
      <section class="party-strip" aria-label="Your party">
        ${HEROES.map((hero) => `<div class="party-chip"><span aria-hidden="true">${hero.icon}</span><div><strong>${hero.name}</strong><small>${hero.role}</small></div></div>`).join("")}
      </section>`;
    app.querySelectorAll("[data-start]").forEach((button) => button.addEventListener("click", () => startMission(Number(button.dataset.start))));
    app.querySelector("[data-reset]")?.addEventListener("click", () => {
      if (window.confirm("Reset all campaign progress? This cannot be undone.")) {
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
      attackMode: false, abilityMode: false, message: "Select a hero to see their movement and attack range.",
      log: ["Your party enters the battlefield."], result: null,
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
      log(`${target.name} is defeated.`);
      if (target.team === "ally") battle.message = `${target.name} has fallen!`;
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
    log(`${attacker.name} hits ${target.name} for ${amount} damage.`);
    battle.message = `${attacker.name} deals ${amount} damage to ${target.name}.`;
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
        battle.message = "Shield Wall needs an enemy next to Aldric.";
        renderBattle();
        return;
      }
      hit.forEach((enemy) => damage(enemy, 4));
      log(`Aldric uses Shield Wall on ${hit.length} ${hit.length === 1 ? "foe" : "foes"}.`);
      battle.message = `Shield Wall hits ${hit.length} ${hit.length === 1 ? "enemy" : "enemies"} for 4 damage.`;
      hero.abilityUsed = true;
      hero.acted = true;
      checkResult();
      renderBattle();
      return;
    }
    battle.abilityMode = true;
    battle.attackMode = false;
    battle.message = hero.id === "ranger" ? "Choose an enemy within 4 tiles for Piercing Shot." : "Choose a target within 3 tiles for Ember Burst.";
    renderBattle();
  }

  function activateAbilityTarget(hero, target) {
    if (hero.id === "ranger") {
      if (distance(hero, target) > 4) { battle.message = "That target is beyond Piercing Shot's 4-tile range."; renderBattle(); return; }
      damage(target, 7);
      log(`Mira fires Piercing Shot at ${target.name} for 7 damage.`);
      battle.message = `Piercing Shot hits ${target.name} for 7 damage.`;
    } else {
      if (distance(hero, target) > 3) { battle.message = "That target is beyond Ember Burst's 3-tile range."; renderBattle(); return; }
      const hit = living("enemy").filter((enemy) => distance(target, enemy) <= 1);
      hit.forEach((enemy) => damage(enemy, 5));
      log(`Soren's Ember Burst catches ${hit.length} ${hit.length === 1 ? "enemy" : "enemies"}.`);
      battle.message = `Ember Burst hits ${hit.length} ${hit.length === 1 ? "enemy" : "enemies"} for 5 damage.`;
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
      battle.message = occupant.hp <= 0 ? `${occupant.name} has fallen.` : occupant.moved && occupant.acted ? `${occupant.name} has already acted this turn.` : `${occupant.name}: move up to ${occupant.move} tiles, then attack.`;
      renderBattle();
      return;
    }
    if (occupant?.team === "enemy") {
      if (!hero || hero.hp <= 0 || hero.acted) return;
      if (battle.abilityMode) return activateAbilityTarget(hero, occupant);
      if (battle.attackMode || (!battle.abilityMode && distance(hero, occupant) <= hero.range)) {
        if (distance(hero, occupant) > hero.range) { battle.message = `${occupant.name} is outside ${hero.name}'s attack range.`; renderBattle(); return; }
        doAttack(hero, occupant);
      } else {
        battle.message = `${occupant.name} is outside attack range. Move closer first.`;
        renderBattle();
      }
      return;
    }
    if (!hero || hero.team !== "ally" || hero.hp <= 0 || hero.moved || !walkable(x, y)) return;
    if (!reachable(hero).has(tileIndex(x, y))) return;
    hero.x = x;
    hero.y = y;
    hero.moved = true;
    battle.message = `${hero.name} moved. Attack an enemy in range or use their ability.`;
    log(`${hero.name} moves into position.`);
    renderBattle();
  }

  function allyEndTurn() {
    if (battle.turn !== "ally" || battle.result) return;
    battle.turn = "enemy";
    battle.selectedId = null;
    battle.message = "The enemy is taking its turn.";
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
      let target = heroes.slice().sort((a, b) => distance(enemy, a) - distance(enemy, b))[0];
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
          log(`${enemy.name} advances.`);
        }
      }
      target = living("ally").slice().sort((a, b) => distance(enemy, a) - distance(enemy, b))[0];
      if (target && distance(enemy, target) <= enemy.range) {
        damage(target, enemy.attack);
        log(`${enemy.name} strikes ${target.name} for ${enemy.attack} damage.`);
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
      battle.message = "Your party is ready. Choose a hero.";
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
          unitMarkup = `<span class="unit-token ${enemyClass} ${occupant.hp <= 0 ? "down" : ""}" aria-label="${occupant.name}">${occupant.icon}</span>
            <span class="health-track ${enemyClass}"><span class="health-fill" style="width:${Math.max(0, occupant.hp / occupant.maxHp * 100)}%"></span></span>`;
        }
        tiles.push(`<button class="${classes}" data-x="${x}" data-y="${y}" aria-label="${occupant ? occupant.name + ", " + occupant.hp + " health" : `Tile ${x + 1}, ${y + 1}${terrain ? ", " + terrain : ""}`}">${terrainIcon ? `<span class="terrain-icon" aria-hidden="true">${terrainIcon}</span>` : ""}${unitMarkup}</button>`);
      }
    }
    const phase = battle.turn === "ally" ? "Your turn" : "Enemy turn";
    const playerRoster = HEROES.map((template) => {
      const unit = battle.party.find((item) => item.id === template.id);
      const unavailable = unit.hp <= 0 || battle.turn !== "ally";
      return `<button class="roster-unit ${unit.id === battle.selectedId ? "active" : ""}" data-hero="${unit.id}" ${unavailable ? "disabled" : ""}>
        <span class="roster-icon">${unit.icon}</span><span class="roster-detail"><span class="roster-name">${unit.name} · ${unit.role}</span><span class="roster-meta">${unit.hp}/${unit.maxHp} HP · ${unit.moved ? "moved" : "ready"} · ${unit.acted ? "acted" : "can act"}</span></span>
        <span class="status-dot ${unit.moved && unit.acted ? "spent" : ""}" aria-hidden="true"></span></button>`;
    }).join("");
    const buttonCanAct = hero && hero.team === "ally" && hero.hp > 0 && !hero.acted && battle.turn === "ally";
    app.innerHTML = `
      <header class="topbar"><div class="brand"><span class="brand-mark" aria-hidden="true">✦</span><div><div class="brand-name">Ashenfall Tactics</div><div class="brand-sub">A fantasy campaign</div></div></div>
        <button class="button button-quiet" data-campaign>← Campaign</button></header>
      <div class="battle-header"><div><div class="eyebrow">Mission 0${battle.missionIndex + 1} · ${mission.region}</div><h1>${mission.title}</h1><p class="muted">${mission.briefing}</p></div></div>
      <div class="battle-layout">
        <section><div class="board-wrap"><div class="board" role="grid" aria-label="Battlefield">${tiles.join("")}</div><p class="board-hint">${battle.abilityMode ? "Choose a highlighted enemy to use your ability." : battle.attackMode ? "Choose a highlighted enemy to attack." : "Green tiles: movement · Red tiles: targets · Water and stone cannot be crossed."}</p></div></section>
        <aside class="side-panel">
          <section class="info-card">
            <div class="turn-banner ${battle.turn === "enemy" ? "enemy-turn" : ""}"><span>${phase}</span><span class="turn-number">Round ${battle.turnNumber}</span></div>
            <ul class="objectives"><li>Defeat all ${living("enemy").length} remaining ${living("enemy").length === 1 ? "enemy" : "enemies"}.</li><li>Keep at least one hero standing.</li></ul>
            <p class="battle-message" aria-live="polite">${battle.message}</p>
          </section>
          <section class="info-card">
            <h3>Your party</h3><div class="roster">${playerRoster}</div>
            ${hero ? `<div class="selected-detail"><h3>${hero.name} · ${hero.role}</h3><p>${hero.ability}: ${hero.abilityText}<br>Attack ${hero.attack} · Range ${hero.range} · Move ${hero.move}</p></div>` : `<div class="selected-detail"><p>Select a hero to inspect their stats and abilities.</p></div>`}
            <div class="action-row">
              <button class="button ${battle.attackMode ? "button-primary" : ""}" data-attack ${buttonCanAct && !hero.acted ? "" : "disabled"}>⚔ Attack</button>
              <button class="button ${battle.abilityMode ? "button-primary" : ""}" data-ability ${buttonCanAct && !hero.abilityUsed ? "" : "disabled"}>✦ Ability</button>
            </div>
            <button class="button button-primary full-width" data-end-turn ${battle.turn === "ally" && !battle.result ? "" : "disabled"}>End turn →</button>
          </section>
          <section class="info-card"><h3>Battle log</h3><ul class="log-list">${battle.log.slice().reverse().map((entry) => `<li>${entry}</li>`).join("")}</ul></section>
        </aside>
      </div>
      <footer class="screen-footer"><span>Move a hero, then attack or use their ability. Each action is once per turn.</span><span>Progress saves automatically</span></footer>
      ${battle.result ? resultOverlay() : ""}`;

    app.querySelectorAll(".tile").forEach((tile) => tile.addEventListener("click", () => onTileClick(Number(tile.dataset.x), Number(tile.dataset.y))));
    app.querySelectorAll("[data-hero]").forEach((button) => button.addEventListener("click", () => onTileClick(...(() => {
      const unit = battle.party.find((item) => item.id === button.dataset.hero);
      return [unit.x, unit.y];
    })())));
    app.querySelector("[data-attack]")?.addEventListener("click", () => {
      battle.attackMode = true;
      battle.abilityMode = false;
      battle.message = `Choose an enemy within ${hero.range} ${hero.range === 1 ? "tile" : "tiles"}.`;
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
      <div class="eyebrow">${victory ? "Battle won" : "Party defeated"}</div>
      <h2 id="result-title">${victory ? (lastMission ? "The realm is saved." : "Victory!") : "The darkness prevails."}</h2>
      <p>${victory ? (lastMission ? "The Ashen Lord has fallen, and the long night is over. Your campaign is complete." : "Your party stands victorious. The next chapter of the campaign is now open.") : "Your heroes have fallen, but the campaign is not over. Regroup and try the mission again."}</p>
      <button class="button button-primary" data-next>${victory && !lastMission ? "Continue to next mission →" : victory ? "Return to campaign" : "Retry mission"}</button>
      ${victory && !lastMission ? '<button class="button button-quiet" data-campaign>Return to campaign</button>' : ""}
    </div></div>`;
  }

  renderCampaign();
})();
