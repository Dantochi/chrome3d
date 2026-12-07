// Removes trademark parts (badges, number plate) from a glTF before optimisation.
// Usage: node scripts/strip-model.mjs <in.glb> <out.glb>
import { NodeIO } from "@gltf-transform/core";
import { prune } from "@gltf-transform/functions";

const DROP = new Set(["badge", "plate"]);
const [input, output] = process.argv.slice(2);
const io = new NodeIO();
const doc = await io.read(input);

let removed = 0;
for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    if (DROP.has(prim.getMaterial()?.getName() ?? "")) {
      mesh.removePrimitive(prim);
      prim.dispose();
      removed++;
    }
  }
}
await doc.transform(prune());
await io.write(output, doc);
console.log(`removed ${removed} primitives -> ${output}`);
