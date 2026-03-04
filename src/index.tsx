import { registerComponent, PluginComponentType } from "@fiftyone/plugins";
import { Operator, OperatorConfig, registerOperator } from "@fiftyone/operators";
import { DoomPanel, clearCachedWad } from "./DoomPanel";

registerComponent({
  name: "doom_panel",
  label: "DOOM",
  component: DoomPanel,
  type: PluginComponentType.Panel,
  activator: () => true,
});

class ClearWadCache extends Operator {
  get config() {
    return new OperatorConfig({
      name: "clear_wad_cache",
      label: "Clear Doom WAD Cache",
      description: "Remove the cached WAD file from browser storage",
      icon: "delete",
      unlisted: false,
    });
  }

  async execute() {
    await clearCachedWad();
  }
}

registerOperator(ClearWadCache, "@Burhan-Q/doom");
