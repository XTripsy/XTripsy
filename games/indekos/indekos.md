[← cd ~/portfolio](../../README.md)

# `$ cat ~/games/indekos.md`

```yaml
Project          : Indekos
Status           : Commercial Rebuild
Context          : Professional Work (@RoleplayStudio)
Platform         : PC (Windows)
Engine           : Unity (Adventure Creator Integration)
Language         : C#
Role             : Gameplay Systems Developer
Version Control  : Unity Version Control (Plastic SCM)
Timeline         : April 2025 – November 2025
```

### Visual Showcase
![Gameplay GIF Indekos](indekos-gif.gif)

```yaml
Showcase      : Narrative life-sim & adventure game restructured for modular quest & daily-life loops
Highlights    : Scene-per-location architecture, dynamic prefab quest spawner, Adventure Creator integration
```

<details>
<summary><b>📸 View Screenshot Gallery (1)</b></summary>
<br>

![Screenshot Indekos 1](indekos-credits.png)

</details>

---

### Problem & Technical Outcome
```yaml
Problem        : Scene bloat and load bottlenecks caused by the legacy 'scene-per-quest' structure
Implementation : Restructured to 'scene-per-location' with a dynamic prefab quest spawner & 4 Editor windows
Outcome        : Reduced scene-loading overhead, unified 16+ GameStates & minimized designer asset duplication
```

---

### Architecture & Gameplay Systems
```yaml
Core Patterns : Custom Singleton & Unified State Manager (16+ GameStates) with InputBridge & Encryption
World & Quest : Migrated from scene-per-quest to scene-per-location + dynamic prefab quest spawning
Plugin Bridge : C# integration with Adventure Creator, NPC crowds, Day/Time cycle & SaveLoadManager
Sub-Systems   : Modular mini-game state handlers, daily activity loops & custom Unity Editor tooling
```

<details>
<summary><b>📂 Inspect Script Architecture (<code>$ tree Assets/Scripts</code>)</b></summary>

```text
├───core
│   ├───Managers (Audio, Character, Component, DateTime, Game, Input, Level, Quest, SaveLoad, Story, UI)
│   ├───additional (Encryption, TriggerManager, BaseTriggers: Action, Dialogue, Door, Input, Rest)
│   └───pattern
│       │   singleton.cs
│       ├───input (InputBridge)
│       └───state (GameState, stateinterface -> Gameplay, Cutscene, MiniGameStates, ActivityStates, NextDay, Pause)
├───editor (ComponentSaveListWindow, GranularApplyWindow, HierarchyHighlighter, PlayModeSave)
└───system
    ├───audio & loading (BGM, SFX, LoadingController)
    ├───MiniGames (Modular Rhythm & Interactive Mini-Game Controllers)
    ├───NPC & World (Crowd, NpcController, MiniMapController, DayCycleController)
    ├───Quest (Quest, QuestController, questcontrollerinterface, UiQuestSystem)
    └───UI (ButtonHover, UIBindSystem)
```

</details>

---

### Links & Media
<pre>
Steam Page     : <a href="https://store.steampowered.com/app/3161550/Indekos/">Steam Store (Indekos)</a>
Source Code    : Private Studio Repository (NDA)
</pre>

<br>

[← cd ~/portfolio](../../README.md)
