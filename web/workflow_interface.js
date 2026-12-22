import { app } from "../../scripts/app.js";

const modes = ["Text to Image", "OpenPose", "Mask Inpaint"];
const installed = new WeakSet();
const rows = new WeakMap();
const hidden = new WeakMap();
const sections = ["resolution_preset", "value", "value_1", "hands_enabled", "region_denoise", "value_2", "rtx_enabled", "control_net_name"];

function widget(node, name) {
    const slot = node.inputs?.find(input => input.name === name);
    return slot && (node.getWidgetFromSlot?.(slot) ?? node.widgets?.find(item => item.name === name));
}

function drawModes(ctx, node, width, y, height) {
    const cell = (width - 20) / 3;
    rows.set(node, { cell, y, height });
    ctx.save();
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    modes.forEach((mode, index) => {
        const active = this.value === mode;
        const x = 10 + cell * index;
        ctx.beginPath();
        ctx.roundRect(x, y, cell - 4, height, 5);
        ctx.fillStyle = active ? "#246b70" : "#242a30";
        ctx.fill();
        ctx.strokeStyle = active ? "#86d9cf" : "#4a535c";
        ctx.stroke();
        ctx.fillStyle = active ? "#ffffff" : "#c7cdd4";
        ctx.fillText(mode, x + (cell - 4) / 2, y + height / 2, cell - 9);
    });
    ctx.restore();
}

function selectMode(pointer, node, canvas) {
    const row = rows.get(node);
    if (!row || canvas.read_only) return false;
    const index = Math.floor((canvas.graph_mouse[0] - node.pos[0] - 10) / row.cell);
    if (index < 0 || index >= modes.length) return true;
    pointer.onClick = () => {
        const mode = widget(node, "mode");
        if (!mode || mode.value === modes[index]) return;
        node.graph.beforeChange();
        mode.value = modes[index];
        mode.callback?.(mode.value, canvas, node);
        node.graph.afterChange();
        update();
        canvas.setDirty(true, true);
    };
    return true;
}

function installLayout(node) {
    if (installed.has(node)) return;
    const layout = node.getLayoutWidgets;
    node.getLayoutWidgets = function () {
        const starts = new Set(sections.map(name => this.inputs.find(input => input.name === name)?.label));
        return layout.call(this).filter(item => !hidden.get(this)?.has(item.label))
            .flatMap(item => starts.has(item.label) ? [{ computeSize: () => [0, 6] }, item] : [item]);
    };
    for (const method of ["isWidgetVisible", "isWidgetRowVisible"]) {
        const original = node[method];
        node[method] = function (item) {
            return !hidden.get(this)?.has(item.label) && original.call(this, item);
        };
    }
    installed.add(node);
}

function appearance(graph, node, name, active, color = "#28484b", background = "#3f6669") {
    const input = node.inputs.find(input => input.name === name);
    const link = input?.link != null && graph.getLink(input.link);
    const target = link && graph.getNodeById(link.origin_id);
    if (!target) return;
    const nextColor = active ? color : "#38253f";
    const nextBackground = active ? background : "#4b3455";
    if (target.color !== nextColor || target.bgcolor !== nextBackground) {
        target.color = nextColor;
        target.bgcolor = nextBackground;
        app.canvas?.setDirty(true, true);
    }
    for (const item of target.widgets ?? []) {
        if (item.element) item.element.style.opacity = active ? "" : "0.45";
    }
}

function update() {
    const graph = app.graph;
    if (!graph) return;
    for (const node of graph.nodes ?? graph._nodes ?? []) {
        if (!node.inputs?.some(input => input.name === "face_prompt")) continue;
        const mode = widget(node, "mode");
        if (!mode) continue;
        installLayout(node);
        const concrete = node.widgets?.find(item => item.name === "mode" && item.type === "combo");
        if (concrete && concrete.draw !== drawModes) {
            concrete.draw = drawModes;
            concrete.onPointerDown = selectMode;
            app.canvas?.setDirty(true, true);
        }
        const inpaint = mode.value === "Mask Inpaint";
        const pose = mode.value === "OpenPose";
        const fields = [];
        if (node.properties?.ponyStudioModeVisibility) {
            if (inpaint) fields.push("resolution_preset", "aspect_preset_when_not_image",
                "swap_aspect_when_not_image", "value", "hires_denoise", "value_2", "model_name");
            else fields.push("region_denoise");
            if (!pose) fields.push("control_net_name", "pose_strength");
            if (node.properties.ponyStudioInpaintSettings) {
                fields.push(...(inpaint ? ["scheduler", "sampler_name"] : ["inpaint_scheduler", "inpaint_sampler"]));
            }
        }
        if (node.properties?.bazilSeparateInpaintSampling) {
            fields.push(...(inpaint ? ["cfg", "steps_total"] : ["inpaint_cfg", "inpaint_steps"]));
        }
        if (node.inputs.some(input => input.name === "hands_enabled")) {
            if (inpaint || widget(node, "value")?.value !== true) fields.push("hires_scale", "hires_denoise", "hires_steps", "hires_cfg");
            if (widget(node, "value_1")?.value !== true) fields.push("face_denoise", "face_steps", "face_cfg", "use_face_prompt");
            if (widget(node, "hands_enabled")?.value !== true) fields.push("hands_denoise", "hands_steps", "hands_cfg");
        }
        if (widget(node, "value_2")?.value !== true) fields.push("model_name");
        if (widget(node, "rtx_enabled")?.value !== true) fields.push("rtx_scale", "rtx_denoise", "rtx_deblur");
        const labels = new Set(node.inputs.filter(input => fields.includes(input.name)).map(input => input.label));
        const previous = hidden.get(node);
        if (!previous || labels.size !== previous.size || [...labels].some(label => !previous.has(label))) {
            hidden.set(node, labels);
            app.canvas?.setDirty(true, true);
        }
        const face = widget(node, "value_1")?.value === true && widget(node, "use_face_prompt")?.value === true;
        appearance(graph, node, "positive", !inpaint, "#232", "#353");
        appearance(graph, node, "negative", !inpaint, "#322", "#533");
        appearance(graph, node, "face_prompt", face);
        for (const name of ["region_positive", "region_negative", "region_image"]) appearance(graph, node, name, inpaint);
        appearance(graph, node, "pose_image", pose);
        for (const id of node.outputs?.find(output => output.name === "pose_preview")?.links ?? []) {
            const link = graph.getLink(id);
            const preview = link && graph.getNodeById(link.target_id);
            if (preview?.type === "PreviewImage" && preview.mode !== (pose ? 0 : 2)) {
                preview.mode = pose ? 0 : 2;
                app.canvas?.setDirty(true, true);
            }
        }
        if (node.properties?.ponyStudioInpaintSettings) {
            const titles = inpaint ? ["1 · Original", "2 · After Inpaint"] : ["1 · Base Generation", "2 · After HiRes"];
            ["pass1", "pass2"].forEach((name, index) => {
                for (const id of node.outputs?.find(output => output.name === name)?.links ?? []) {
                    const link = graph.getLink(id);
                    const preview = link && graph.getNodeById(link.target_id);
                    if (preview?.type === "PreviewImage" && preview.title !== titles[index]) {
                        preview.title = titles[index];
                        app.canvas?.setDirty(true, true);
                    }
                }
            });
        }
    }
}

app.registerExtension({
    name: "Bazil.WorkflowInterface",
    setup() { setInterval(update, 150); },
    afterConfigureGraph: update,
});
