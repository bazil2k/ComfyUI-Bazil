from comfy_api.latest import ComfyExtension, io

WEB_DIRECTORY = "./web"


class PonyStudioMode(io.ComfyNode):
    @classmethod
    def define_schema(cls):
        return io.Schema(
            node_id="PonyStudioMode",
            display_name="Pony Studio Mode",
            category="utilities/logic",
            inputs=[
                io.Combo.Input("mode", options=["Text to Image", "OpenPose", "Mask Inpaint"]),
            ],
            outputs=[
                io.Boolean.Output(display_name="OpenPose"),
                io.Boolean.Output(display_name="Mask Inpaint"),
            ],
        )

    @classmethod
    def execute(cls, mode):
        return io.NodeOutput(mode == "OpenPose", mode == "Mask Inpaint")


class PonyStudioExtension(ComfyExtension):
    async def get_node_list(self):
        return [PonyStudioMode]


async def comfy_entrypoint():
    return PonyStudioExtension()

