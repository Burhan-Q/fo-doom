import { registerComponent, PluginComponentType } from "@fiftyone/plugins";
import { DoomPanel } from "./DoomPanel";

registerComponent({
  name: "doom_panel",
  label: "DOOM",
  component: DoomPanel,
  type: PluginComponentType.Panel,
  activator: () => true,
});
