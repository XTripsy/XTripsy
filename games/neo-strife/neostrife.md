[← cd ~/portfolio](../../README.md)

# `$ cat ~/games/neo-strife.md`

```yaml
Project          : Neo Strife
Status           : Prototype / Technical Challenge
Context          : Personal Project
Platform         : PC (Windows)
Engine           : Unreal Engine
Language         : C++ (Zero Blueprints)
Role             : Solo Developer (Gameplay, Systems & 2D Pixel Art)
Version Control  : Git
Timeline         : January 2025 - February 2025
```

### Visual Showcase
![Gameplay GIF Neo Strife](neostrife-gif.gif)

```yaml
Showcase      : Fast-paced FPS built 100% in C++ without Blueprints in Unreal Engine
Highlights    : Pure C++ Gameplay Framework, Card & CC Damage system, Interface-driven architecture
```

<details>
<summary><b>📸 View Screenshot Gallery (3)</b></summary>
<br>

![Screenshot Neo Strife 1](gameplay-1.png)
![Screenshot Neo Strife 2](gameplay-2.png)
![Screenshot Neo Strife 3](gameplay-3.png)

</details>

---

### Problem & Technical Outcome
```yaml
Problem        : Implementing full FPS gameplay, UI/HUD & card mechanics in Unreal Engine without Blueprints
Implementation : Built pure C++ GameMode, HUD, UInterfaces & custom UDamageType subclasses from scratch
Outcome        : Strengthened command of Unreal's C++ Gameplay Framework, header structure & decoupled interfaces
```

---

### Architecture & Gameplay Systems
```yaml
Core Framework : 100% C++ Unreal Gameplay Framework (GameMode, PlayerController, Character, HUD)
Combat & Cards : Card & DataCard system, custom Projectiles, and 5+ Crowd-Control DamageTypes
Decoupling     : 6 Custom C++ UInterfaces (Character, Controlled, Damage, GameMode, HUD, Projectile)
Polish & Art   : C++ CameraShake classes (Attack, Damaged, Deflect), Function Libraries & 2D Pixel Art
```

<details>
<summary><b>📂 Inspect Script Architecture (<code>$ tree Source/NeoStrife</code>)</b></summary>

```text
├───Core (NeoStrifeGameMode, NeoStrifePlayerController, NeoStrifeCharacter, NeoStrifeHUD, Card, DataCard, Projectile)
├───Camera (CameraShakeAttack, CameraShakeDamaged, CameraShakeDeflect)
├───Components (CharacterComponent)
├───Damage (BaseDamageType -> DisableCardCC, NoneCC, SlowCC, StuntCC)
├───Interface (InterfaceCharacter, InterfaceControlled, InterfaceDamage, InterfaceGameMode, InterfaceHUD, InterfaceProjectile)
└───Library (LibraryCard, LibraryFunction)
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
