import fiftyone.operators as foo
import fiftyone.operators.types as types


class LaunchDoom(foo.Operator):
    @property
    def config(self):
        return foo.OperatorConfig(
            name="launch_doom",
            label="Play Doom",
            description="Play Doom inside FiftyOne via WebAssembly",
            icon="sports_esports",
            unlisted=False,
        )

    def resolve_input(self, ctx):
        inputs = types.Object()
        inputs.md(
            "## DOOM\n\n"
            "Play Doom inside FiftyOne via WebAssembly (Dwasm).\n\n"
            "You will be prompted to select a WAD file in the game panel.\n"
            "Supports DOOM1.WAD (shareware), DOOM.WAD, DOOM2.WAD, FreeDoom, etc.\n\n"
            "**Controls:** Arrow keys to move, Ctrl to fire, "
            "Space to open doors, Shift to run.\n\n"
            "Press **Execute** to open the Doom panel.",
        )
        return types.Property(inputs, view=types.View(label="Play Doom"))

    def execute(self, ctx):
        ctx.ops.open_panel("doom_panel", is_active=True, layout="horizontal")
        return {}


def register(p):
    p.register(LaunchDoom)
