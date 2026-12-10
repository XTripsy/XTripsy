[← cd ~/portfolio](../../README.md)

# `$ cat ~/games/fish and fish.md`

```yaml
Project          : fish and fish (Networked OpenGL Game)
Status           : Prototype / Academic Project
Context          : 3-Person Team Project
Platform         : PC (Windows)
Engine           : Custom Engine (OpenGL | GLM | GLFW | ImGui)
Language         : C++ & JSON
Role             : Engine & Core Loop Programmer
Version Control  : Git
Timeline         : October 2025 - November 2025
```

### Visual Showcase
```yaml
Showcase      : Custom C++ OpenGL shooter decoupled from a backend GameAPI for networked state sync
Highlights    : OpenGL graphics pipeline, ECS & design-pattern core loop, JSON data-driven levels
Media Status  : Gameplay captures pending upload
```

---

### Problem & Technical Outcome
```yaml
Problem        : Keeping the OpenGL rendering and gameplay loop responsive while syncing state with a web API
Implementation : Built a decoupled C++ core loop & ECS layer isolated from the Integration/ network module
Outcome        : Clean separation of concerns between graphics/gameplay execution and external API communication
```

---

### Architecture & Gameplay Systems
```yaml
Core Engine   : Custom C++ game loop built on ECS, Singleton, State, Factory & core design patterns
Graphics      : Low-level OpenGL pipeline (Shaders, VAO/VBO/EBO, Textures), GLM math & ImGui debug UI
Gameplay      : Entity components/systems, Raycast logic, Enemy/Timer behaviors & JSON data_levels
Net Boundary  : Decoupled engine/game loop cleanly isolated from Integration/ & ASP.NET GameAPI backend
```

<details>
<summary><b>📂 Inspect Engine & Game Architecture (<code>$ tree Source</code>)</b></summary>

```text
├───FishAndFish (C++ OpenGL Client — Core Loop & Rendering)
│   ├───core
│   │   ├───engine
│   │   │   ├───factory
│   │   │   ├───input
│   │   │   ├───singleton
│   │   │   └───state (states)
│   │   ├───graphics_pipeline (shaders)
│   │   └───patterns
│   ├───game
│   │   ├───entity (components, systems)
│   │   ├───level (JSON data_levels loader)
│   │   ├───logic
│   │   ├───personal (awan, enemy, manuk, timer)
│   │   └───ray
│   ├───Integration (Client-side API & network bridge)
│   └───assets (ai, character, data_levels, environment, font, prefabs, ui)
└───GameAPI (Backend Server — Teammate Scope)
    └───Controllers, Data, DTOs, Migrations, Models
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
