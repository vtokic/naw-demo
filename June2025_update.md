# new assets

These files need to be added to shopify cdn (I might need to bump up the cdn url and recompile once you do that).

- assets.zip/gltf/brake.draco.glb
- assets.zip/gltf/caster.draco.glb
- assets.zip/gltf/footrest.draco.glb
- assets.zip/gltf/hinge.draco.glb
- assets.zip/gltf/mainframe.draco.glb
- assets.zip/gltf/wheel.draco.glb
- assets.zip/gltf/antitipper.draco.glb
- assets.zip/gltf/handle.draco.glb
- assets.zip/gltf/lapstacker.draco.glb
- assets.zip/textures/forgedCF2.png
- assets.zip/textures/forgedCF2_normals.png
- assets.zip/textures/forgedCF_normals.png
- assets.zip/textures/glitter_normal.png
- assets.zip/textures/glittermap.png

# input params

## new input params

- `lapstacker` - number 0 or 1
  - 0 = no lapstacker
  - 1 = lapstacker
- `flipUpHandles` - number 0 or 1
  - 0 = no flip up handles
  - 1 = flip up handles
- `casterType` - number 0, 1, or 2
  - 0 = standard caster
  - 1 = frog caster
  - 2 = ofroad caster (currently disabled)
- `antitippers` - number 0 or 1
  - 0 = no antitippers
  - 1 = antitippers

## changed input params

- `seatType` - number 0, 1, or 2

  - 0 = Carbonfiber (used to be "hard)
  - 1 = Soft
  - 2 = Aluminium (new)

- `camberRiserClampType` - number 1 (0 = the NOGUARD option - is removed)
  - 1 = standard clamp with clothes guard

## changed input defaults

- `color2` - "black" - the input is not used in shopify, but the value will change to match the color1 material (i.e. if color1 is any of the powder coats, color2 will be "black", and if it's any of the anodized colors, color2 will be "alublack")
