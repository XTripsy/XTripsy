[← cd ~/portfolio](../../README.md)

# `$ cat ~/games/duck.md`

```yaml
Project          : Duck
Status           : Foundational Project
Context          : Personal Project
Platform         : PC (Windows)
Engine           : Unreal Engine
Language         : Blueprint (Visual Scripting)
Role             : Solo Developer (Gameplay, AI & 3D Assets)
Version Control  : Git
Timeline         : December 2023 - March 2024
```

### Visual Showcase
![Gameplay GIF Duck](duck-gif.gif)

```yaml
Showcase      : 3D Platformer built entirely in Unreal Engine Blueprints with custom 3D assets
Highlights    : Unreal Gameplay Framework, Behavior Tree enemy AI, custom 3D modeling & animations
```

<details>
<summary><b>📸 View Screenshot Gallery (4)</b></summary>
<br>

![Screenshot Duck 1](gameplay-1.png)
![Screenshot Duck 2](gameplay-10.png)
![Screenshot Duck 3](gameplay-11.png)
![Screenshot Duck 4](gameplay-6.png)

</details>

---

### Problem & Technical Outcome
```yaml
Problem        : Learning Unreal Engine workflows, 3D asset integration & AI logic as a solo developer
Implementation : Leveraged Unreal Gameplay Framework with modular Blueprint Interfaces and Behavior Trees
Outcome        : Delivered a complete 3D platformer with responsive controls, custom assets & dynamic enemy AI
```

---

### Architecture & Gameplay Systems
```yaml
Architecture  : Unreal Gameplay Framework (GameMode, GameInstance, PlayerController, Character)
Logic & Code  : 100% Blueprint Visual Scripting (Event Graphs, Blueprint Interfaces, Macro Libraries)
Enemy AI      : Unreal AI System using Behavior Trees, Blackboard, AIController & NavMeshBounds
World & Art   : Custom 3D environment/character modeling, platforming obstacles & interactive triggers
```

<details>
<summary><b>📂 Inspect Blueprint Architecture (<code>$ tree Content/Blueprints</code>)</b></summary>

```text
├───Core (BP_DuckGameMode, BP_DuckGameInstance, BP_DuckPlayerController)
├───Player (BP_DuckCharacter, ABP_DuckAnimBlueprint)
├───AI
│   ├───Controllers (AIC_EnemyController)
│   └───BehaviorTree (BT_EnemyAI, BB_EnemyBlackboard, BTT_Tasks, BTS_Services)
├───Gameplay
│   ├───Platforms (BP_MovingPlatform, BP_RotatingGear, BP_BouncePad)
│   └───Interactables (BP_Checkpoint, BP_Collectible, BP_HazardTrigger)
└───UI (WBP_MainMenu, WBP_PlayerHUD, WBP_PauseMenu)
```

</details>

---

### Links & Media
<pre>
Full Video     : -
Playable Build : -
</pre>

<br>

[← cd ~/portfolio](../../README.md)
