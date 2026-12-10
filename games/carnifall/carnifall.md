[← cd ~/portfolio](../../README.md)

# `$ cat ~/games/carnifall.md`

```yaml
Project          : Carnifall
Status           : Prototype
Context          : Indie Team (@AegisStudio)
Platform         : PC (Windows)
Engine           : Unity
Language         : C#
Role             : Systems & Gameplay Programmer
Version Control  : Git
Timeline         : August 2025 - August 2025
```

### Visual Showcase
![Gameplay GIF Carnifall](carnifall-gif.gif)

```yaml
Showcase      : Third-person wave-based arena combat
Highlights    : Unified state management, turret placement, object-pooled projectiles
```

<details>
<summary><b>📸 View Screenshot Gallery (3)</b></summary>
<br>

![Screenshot Carnifall 1](gameplay-1.png)
![Screenshot Carnifall 2](gameplay-2.png)
![Screenshot Carnifall 3](gameplay-3.png)

</details>

---

### Problem & Technical Outcome
```yaml
Problem        : Input conflicts across Gameplay, BuildTurret & Pause states plus GC spikes from frequent projectiles
Implementation : Implemented unified 5-state GameState/PlayerState FSMs & centralized ObjectPoolManager (3 enemy, 3 turret types)
Outcome        : Isolated player actions across all 5 states and reduced runtime GC allocation spikes from projectiles/enemies
```

---

### Architecture & Gameplay Systems
```yaml
Core Patterns : Unified State Manager (Singleton + State), Observer, Factory, Decorator
Data & Memory : ScriptableObject Data Architecture & custom ObjectPoolManager
AI & Entities : Modular FSM for Enemies (Melee, Ranged, Boss) & Turrets (Single, Multi, Heal)
Player & TPS  : Decoupled TPSCamera, InputManager, PlayerSkills, Fire & Grenade systems
```

<details>
<summary><b>📂 Inspect Script Architecture (<code>$ tree Assets/Scripts</code>)</b></summary>

```text
├───Controls
│       Controller.cs
├───Core
│   ├───Data (ScriptableObjects: Audio, Enemy, Player, Tower, Turrets, Projectile)
│   ├───decorator
│   ├───Entities
│   │   ├───AI (BossAI, EnemyAI, MeleeEnemyAI, RangedEnemyAI)
│   │   ├───Grenade (ExplotionSystem, GrenadeSystem)
│   │   ├───State
│   │   │   ├───EnemieState (Chase, Jumping, MeleeAttack, RangedAttack, Stunned)
│   │   │   └───TurretState (TurretFiringState, TurretIdleState)
│   │   └───Turrets (BaseTurret, HealingTurret, MultipleTargetTurret, SingleTargetTurret)
│   ├───factory
│   ├───observer
│   ├───singleton (Audio, Cheat, Component, Game, Input, Level, Ui Manager)
│   └───state (GameState, StateInterface -> MainMenu, Gameplay, BuildTurret, Pause, GameOver)
├───Manager (EnemySpawner, ObjectPoolManager, TurretManager, WaveManager)
├───single
│   ├───base (HealthSystem, PlayerMovementData)
│   ├───camera (TPSCamera)
│   └───player (Animation, Fire, Footsteps, Health, Interact, Movement, Skills)
└───UI (GameUI)
```

</details>

---

### Links & Media
<pre>
Full Video     : <a href="https://youtu.be/HOl8ArfCyUw">https://youtu.be/HOl8ArfCyUw</a>
Playable Build : -
</pre>

<br>

[← cd ~/portfolio](../../README.md)
