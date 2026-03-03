import fiftyone.operators as foo
import fiftyone.operators.types as types


class LaunchDoom(foo.Operator):
    @property
    def config(self):
        return foo.OperatorConfig(
            name="launch_doom",
            label="Play Doom",
            description="Launch the original Doom shareware inside FiftyOne",
            icon="sports_esports",
            unlisted=False,
        )

    def resolve_input(self, ctx):
        inputs = types.Object()
        inputs.md(
            "info",
            "## DOOM (1993 Shareware)\n\n"
            "Launch the original Doom shareware running locally in your "
            "browser via WebAssembly.\n\n"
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
