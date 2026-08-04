# PALM CITY — Storyline & Game Design

**A POP-DEV game.** Cold-open cinematic: *"POP-DEV presents — PALM CITY."*

This is a living document. It describes the full story, how the game is played, and how it ends **as of now**. As we add features, we update this file.

---

## Logline

**Beloved** arrives in Palm City with empty pockets and a phone number on a napkin. By the end, Beloved owns the coast — the trading floor, the mainframe, and the people who thought they were in charge. It's the story of a small-time courier who turns out to be a futures trader and a hacker, and who plays every angle of a sun-bleached island city until the whole board belongs to them.

---

## Setting — Palm City

An island city ringed by beach and open sea, rendered with a physically-based, filmic graphics pipeline — a full day/night cycle with a real moving sun, and live weather (clear, overcast, rain, and thunderstorms with lightning).

### Graphics

The renderer runs a modern PBR pipeline: **ACES filmic tone mapping** with sRGB output, so light behaves and rolls off like a camera rather than flat paint.

- **Atmospheric sky** — a custom shader dome with a true sun disc, glow and horizon haze, driven by time of day. The sun physically **tracks across the sky**, so shadows swing from long-east at dawn to short at noon to long-west at dusk.
- **Real reflections** — the sky is captured into an environment map, so car paint, glass, marble and water reflect the actual sky and time of day.
- **PBR materials** — every surface has roughness and metalness: metallic car paint, sharp glass, rough concrete, matte cloth and skin.
- **Procedural surface detail** — asphalt, sand, grass and pavement are generated at load with albedo *and* normal maps, so surfaces catch light with real texture instead of reading as flat colour.
- **Ocean shader** — animated multi-layer waves, fresnel sky mixing, and sun glitter across the water. Storms visibly roughen the sea.
- **Wet-weather response** — rain darkens the roads and drops their roughness, so wet asphalt turns genuinely reflective.
- **Cinematic post-processing** — bloom on highlights, vignette, subtle chromatic aberration and film grain, all stronger at night and in storms.
- **Volumetric light shafts** — when the sun is in frame, god rays stream through the skyline, fading out in rain and at night.
- **Wet-road reflections** — while it rains, the world is re-rendered from beneath the road plane and mirrored into the asphalt, so the city reflects in the wet street.
- **Real traffic signals** — proper signal heads on mast arms with red/amber/green lenses, hooded and back-plated, that actually switch (and unlit bulbs still read as dark glass). Pedestrian signals on the opposite corner.
- **Detail** — zebra crossings at every intersection, rooftop AC units, aircraft-warning beacons on towers, and window lights that glow after dark.
- **Moonlit nights** — the day cycle runs about five minutes, so night comes around often. Night is lit by real moonlight (a cool key light from the moon side plus lifted exposure), so dark hours stay readable and atmospheric rather than pitch black.
- **Quality tiers** — LOW / MEDIUM / HIGH / ULTRA, cycled live with **K** and remembered between sessions. An adaptive guard automatically steps quality down if the framerate drops, so it stays smooth on modest hardware.
- **Brightness control** — `[` and `]` adjust exposure to suit your monitor, and the setting is remembered.
- **Black-screen self-heal** — if the renderer ever comes back blank on unusual hardware, the game detects it and steps the pipeline down (post-processing → reflections → colour pipeline) until a picture appears, telling you what it changed.

Districts and landmarks:

- **Downtown grid** — an 8×8 block city of towers, parks, and traffic with working traffic lights, brake lights, and street lamps that glow at night.
- **Wall Street** — the finance district: the **NYSE** with its columned façade and the **Charging Bull**. Home of the opening and closing bells.
- **Palm City Market** — an open-air plaza of stalls and four walk-in shops (grocer, clothing, electronics, gun shop), busy with crowds.
- **Palm International Airport** — runway, terminal, tower, and hangar on the north beach, with a flyable crop-duster.
- **The Docks & pier** — speedboats, buoys, anchored sailboats.
- **The White House** — a neoclassical seat of power on the west beach.
- **Flagstaff House, Ghana** — the Golden-Jubilee-style seat of government in Ghana's red-gold-green, with the Black Star, on the east beach.
- **Palm City Military Base** — a huge fenced compound: HQ, barracks rows, hangars, watchtowers, and jeeps on the north-west beach.
- **POP Motors** (luxury & cyber car dealership) and **Palm Estates** (luxury homes realtor).
- **Gas stations** and hackable **ATMs** scattered through the city.

---

## The protagonist — Beloved

Beloved is two people in one body: a **financial futures trader** with a feel for the tape, and a **hacker** who can open any lock that runs on a network. Uncle **Ray** — a washed-up cabbie with "opportunities" — is the on-ramp. Ray thinks he's teaching Beloved the hustle. He has no idea he's lit the fuse on someone who will end up owning the whole island.

---

## How the game plays

Third-person open world. Everything is one browser file; progress **autosaves** to the browser at missions and purchases, and there are **Save / Load / Restart** options in the menus.

**On foot:** walk, sprint, punch (two hits drops an ordinary pedestrian; roughly a third of people are tough and will fight back), and shoot once you've earned the pistol. People are properly built characters — separate heads, necks, hands and shoes, with hairstyles, caps, jackets, skirts, backpacks and body-size variation across both genders. The city carries a crowd of around ninety, distance-culled so density costs nothing. You collide with cars, walls, and props.

**Shopping (press B at a shop):** the Market has four walk-in stores with real effects — the grocer sells food that heals, the gun shop sells ammo and body armour that absorbs damage, the clothing store changes the outfit you actually wear, and the electronics store sells perks: a burner phone, a portable rig that hacks 40% faster, and a police scanner that cools your wanted level twice as fast.

**Side jobs (press V):** your phone lists repeatable contracts once Ray puts you on the trading floor — see *Side contracts* below.

**Driving:** steal or own cars across several classes — sedan, taxi, sports, truck, and the new **modern EV** and **cyber** cars. Every car has a **real dial speedometer**, a **fuel gauge** (refuel at gas stations), damage with smoke/fire/explosions, skid marks, and headlights at night. Press **C** for **self-drive** — the car autonomously drives toward your current objective.

**Boats & planes:** take a speedboat out past the buoys, or fly the crop-duster off the runway (throttle, climb, dive, and land — crash into a building and it's a fireball).

**Law:** a five-star wanted system. Crimes draw police who chase, ram, and arrest you. At **three stars on the water**, marine units launch from your stretch of coast. At **four stars**, a police helicopter joins the hunt — spinning rotors, strobes, and a searchlight that tracks you after dark. Get **BUSTED** or **WASTED** and you respawn for a fee.

**Finance (press T):** the **POP Trade Terminal** lists ten instruments — futures (S&P, Nasdaq, crude, gold), Bitcoin, and Palm City stocks. Prices move live; the **NYSE opening bell rings at 9:30** and the **closing bell at 16:15** (in-game time). Buy and sell to grow your **net worth**, shown on the HUD and scrolling on the ticker tape.

**Hacking (hold J):** breach ATMs for cash and, sometimes, an **insider tip** that makes one instrument spike — trade on it before the market catches up. Certain missions require a hack to proceed.

**Property (press B):** buy **luxury cars** at POP Motors and **luxury homes** at Palm Estates. Owned cars sit in your lot with a full tank; owned homes appear on the map and become your spawn point. Assets count toward net worth.

**Map:** a satellite-style minimap (green land, blue sea, tan roads), and press **Tab** for the full-screen map with every landmark labeled — it pauses the game while open.

**Menus:** a start menu (New Game / Continue / Replay Intro) after the cinematic, and a pause menu (Resume / Save / Load / Restart) with the full control list.

### Controls

`WASD` move/drive · `Shift` sprint · `Space` handbrake/climb · `E` enter/exit vehicle · `F` punch · `G` shoot · `H` horn · `C` self-drive · `M` radio · `Tab` map · `T` trade · `J` hack · `B` buy/refuel · `V` phone / side jobs · `K` graphics quality · `[` `]` brightness · `O` shadows · `P`/`Esc` pause · `Enter` talk/advance · `R` respawn.

**Gamepad** (plug in and play): left stick steers and moves, right trigger throttle, left trigger brake, **A** enter/exit vehicle, **X** punch, **B** shoot, **Y** horn, **LB** self-drive, **RB** map, **Start** pause, **Back** markets.

---

## The campaign

Fifteen story missions in two acts, all run from Ray's payphone (the glowing marker).

### Act 1 — The Hustle (Ray's crime arc)

1. **First Steps** — meet Luigi at the pizza joint.
2. **Wheels** — get your first car and bring it to Luigi.
3. **Hot Slices** — three timed pizza deliveries.
4. **Fare Game** — steal a taxi, run a passenger uptown.
5. **Repo Job** — repossess an orange sports car under police heat; earns you Ray's **pistol**.
6. **Street King** — a five-checkpoint, ninety-five-second street race.
7. **Too Hot** — the repo owner sends the whole PCPD after you; lose the heat.
8. **The Big Score** — grab three packages city-wide under constant heat, deliver to the docks.
9. **Wet Work** — take Ray's boat out to a floating crate and bring it home.
10. **The Last Wave** — a final sea getaway past the reef.
11. **Flight School** — fly the crop-duster through practice rings and land it.

### Act 2 — The Long Game (finance & hacker arc)

12. **The Terminal** — Ray reveals Beloved's real past and fronts seed capital. Get to Wall Street, open the trading terminal, and grow your net worth to the target. *Teaches trading.*
13. **Inside Job** — breach a downtown data node (hold **J**), then trade on the insider tip to hit a bigger net-worth target. *Teaches hacking + trading together.*
14. **The High Life** — spend it where people can see it: buy a car at POP Motors and a luxury home at Palm Estates.
15. **Seats of Power** — the finale. Pay respects at the **White House**, visit **Flagstaff House** in Ghana, then infiltrate the **Military Base** and breach the mainframe.

---

## Side contracts (repeatable, Act 2)

Once the trading arc opens up, your phone (**V**) carries six repeatable contracts. They pay well, never advance the story, and can be run as often as you like.

- **Pump & Dump** / **Short the Street** — breach a data node or leak numbers off the NYSE floor, then trade the move you caused. Hacking during these actually skews a real instrument, so the tip is worth money.
- **Base Heist: Armoury** / **Base Heist: Convoy** — breach the military mainframe and run the crate to the docks, or steal a truck out of the motor pool.
- **Political Favour: Envoy** / **Donor Run** — carry sealed papers between the White House and Flagstaff House, or collect a "donation" at the market.

## How it ends (current build)

At the end of **Seats of Power**, Ray sums it up: *"The markets, the mainframe, the men in charge — all of it runs through you now."* Beloved came to Palm City with a napkin and leaves owning the coast, the sea, the sky, and the secrets. The campaign closes on a **★ YOU OWN PALM CITY ★** beat and drops you into open-ended **free roam** — keep trading, hacking, buying property, flying, sailing, and stacking net worth with the whole island as your playground.

There is no "game over" ending — the finish is an ascension. The city stays open.

---

## Economy reference

**Vehicles (POP Motors):** Street Sedan · Hauler 4×4 · Palma GT (sports) · Aurora EV (modern) · Nyx Cyber (cyber) — roughly $9k up to $240k.

**Homes (Palm Estates):** Marina Condo · Palm Villa · Cliffside Mansion · Presidential Estate — roughly $300k up to $7.5M.

**Markets:** ES, NQ, CL, GC (futures), BTC, and POP / VICE / PALM / GHC / MIL (stocks). Open 9:30–16:15 game-time; prices crawl after hours.

---

## Testing

The game ships with a headless test harness: `test/harness.js`. It stubs THREE.js and the DOM so the whole game can be simulated frame-by-frame in Node — the full 15-mission campaign, driving, flight, boats, combat, trading, hacking, property, weather and the graphics pipeline.

```
node test/harness.js
```

157 assertions, expected to print `ALL 157 TESTS PASSED`.

## Publishing

The `deploy/` folder is a ready-to-upload copy of the game with a README covering
Netlify Drop, GitHub Pages (workflow included) and Cloudflare/Vercel. The game is one
static file, so any static host works with no build step.

## Roadmap (to update as we build)

- True screen-space reflections with a depth/normal G-buffer (the current wet-road pass is planar).
- Interiors you can walk into.
- Motorcycles and a bicycle.
- Mission replay from the phone, plus a stat/achievement screen.
- Multiplayer or leaderboards (needs a backend).

*Document version: 15 missions, finance + hacking, landmarks, property, satellite map, cinematic intro, full save/load, and the PBR/filmic graphics pipeline. Update this file as features land.*
