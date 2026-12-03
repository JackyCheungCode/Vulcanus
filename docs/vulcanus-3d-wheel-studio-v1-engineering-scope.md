# Vulcanus 3D Wheel Studio — V1 Engineering Scope

## Delivery target

This feature is developed inside the existing `JackyCheungCode/Vulcanus` repository, on `feature/vulcanus-3d-wheel-studio`. It is not a separate URANUS project. The workspace uses the repository's Porsche Design System components and existing Worker preview pipeline.

## Stage 1 — Reliability foundation

- Import GLB/GLTF, OBJ + MTL, FBX and STL.
- GLTF/FBX/MTL companion resources are resolved from files selected together where their references can be matched by filename.
- Imported meshes can be selected individually and manually assigned to Face, Barrel, Lip, Bolts, Cap or Other. Multiple meshes can be targeted through a component role.
- Material editing isolates shared source materials before mutation.
- PBR texture channels include base colour, roughness, metalness and normal maps.
- Texture disposal checks whether a texture remains referenced by another material.
- Undo/redo snapshots include material scalar values, texture references, visibility, transforms, selected mesh and manual role assignments.
- Replaced model geometry/material resources are disposed when a model is replaced.

Known limits: GLTF external resources still depend on selecting all referenced files and preserving their filenames. STL does not carry reliable unit metadata. Some proprietary FBX/OBJ material extensions are not guaranteed to round-trip. Centre-cap replacement is a best-effort visual fit, not a datum-controlled assembly constraint.

## Stage 2 — Parametric geometry

The concept generator exposes nominal inputs for:
- Diameter and width
- ET offset
- PCD and bolt count
- Centre bore
- Spoke count
- Face concavity, lip depth and face thickness

The generated model is a procedural concept mesh. It supports design exploration and exports as GLB, but it is not a watertight, tolerance-controlled, finite-element-validated or production-ready CAD model. The centre-bore reference is visual geometry; the current generator does not Boolean-cut all manufacturing features.

## Stage 3 — Material and rendering

- PBR starting presets: forged silver, satin black, polished aluminium, brushed titanium, ceramic white and satin bronze.
- Existing per-component colour, roughness, metalness and texture-map controls remain available.
- Viewport exposure and pixel-ratio quality controls are provided.
- Lighting is a studio-light rig; it is not an HDRI-based calibrated product-rendering pipeline.
- GLB export packages supported geometry/material/texture resources where supported by Three.js exporter.

## Stage 4 — Engineering inspection and fitment

- Nominal specification annotations show diameter, width, ET, bolt pattern and centre bore.
- The section control is a visual inspection aid only.
- Fitment comparison checks entered target values for diameter, width, offset, PCD, centre bore and bolt count against configured tolerances.

The fitment comparison is not an OEM vehicle-fitment database. It does not establish brake-caliper, suspension, steering, fender, tyre, load-rating or homologation clearance. A green comparison result means only that the entered values fall within the UI comparison tolerances.

## Stage 5 — Project and version management

- Project settings can be saved as named browser-local versions.
- Project settings can be exported/imported as JSON.
- GLB is exported separately for 3D geometry and supported material/texture assets.
- Browser-local versions are device/browser scoped; they are not cloud-synced or collaborative.

## Validation status

- GitHub Actions build and repository validation: passing for the commit recorded in the PR checks.
- Cloudflare isolated preview deployment: successful in the same workflow.
- Interactive browser QA with representative production wheel assets: still required.
- Production Worker: unchanged; PR #21 remains unmerged until explicitly approved.

## Release acceptance checklist

1. Open the preview route and verify all PDS controls render without runtime errors.
2. Generate several wheel variants (14–24 inch diameter, multiple widths, offsets, PCDs, bolt counts and spoke counts); inspect scale, orientation and face geometry.
3. Import representative GLB, GLTF with external buffers/textures, OBJ+MTL, FBX and STL assets.
4. Verify manual component assignment, hide/show, material isolation, all texture channels, undo/redo and GLB round-trip.
5. Replace/restore centre caps on at least two differently oriented source models.
6. Save, reload, export and re-import project settings; confirm GLB remains a separate asset.
7. Compare fitment inputs against known vehicle specifications and verify that the UI does not present the result as a guaranteed fitment approval.
