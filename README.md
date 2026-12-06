# ComfyUI Bazil

**Custom nodes and practical workflows by Bazil.**

[Node pack](#pony-studio-mode) · [EasyUse workflow](#bazil-easyuse-v3) · [Installation](#installation) · [Issues](https://github.com/bazil2k/ComfyUI-Bazil/issues)

## Pony Studio Mode

A mode selector for ComfyUI workflows. Its two boolean outputs control OpenPose and masked inpainting branches.

| Selected mode | OpenPose output | Mask Inpaint output |
| --- | --- | --- |
| Text to Image | false | false |
| OpenPose | true | false |
| Mask Inpaint | false | true |

The node identifier is **PonyStudioMode**, matching existing Bazil EasyUse workflows.

## Installation

Run this command inside your ComfyUI **custom_nodes** directory:

```bash
git clone https://github.com/bazil2k/ComfyUI-Bazil.git
```

Restart ComfyUI and refresh the browser. Requires a current ComfyUI installation with **comfy_api.latest**. The mode selector has no additional Python dependencies.

If you installed the earlier **pony_studio_face_prompt** package, keep only one installation providing PonyStudioMode to avoid duplicate node registrations.

You can also use **Code → Download ZIP** and extract its contents into **custom_nodes/ComfyUI-Bazil**.

## Bazil EasyUse v3

[Download the workflow](https://github.com/bazil2k/ComfyUI-Bazil/raw/refs/heads/main/workflows/Bazil_Easyuse_v3.json), then drag the JSON file into ComfyUI.

A Pony XL workflow with a compact Settings subgraph and three modes:

| Mode | Purpose |
| --- | --- |
| Text to Image | Generate an image from positive and negative prompts |
| OpenPose | Extract a skeleton from a reference photo and guide generation |
| Mask Inpaint | Edit a masked region of an uploaded image |

The workflow includes an optional HiRes pass, optional FaceDetailer, optional model upscale, separate face and region prompts, intermediate image previews, and final image saving.

### Required node packs

- [ComfyUI Bazil](https://github.com/bazil2k/ComfyUI-Bazil)
- [ComfyUI-DaSiWa-Nodes](https://github.com/darksidewalker/ComfyUI-DaSiWa-Nodes)
- [ComfyUI-Impact-Pack](https://github.com/ltdrdata/ComfyUI-Impact-Pack)
- [ComfyUI-Impact-Subpack](https://github.com/ltdrdata/ComfyUI-Impact-Subpack)
- [rgthree-comfy](https://github.com/rgthree/rgthree-comfy)
- [ComfyUI ControlNet Auxiliary Preprocessors](https://github.com/Fannovel16/comfyui_controlnet_aux)

### Models and first run

Select your own compatible Pony XL checkpoint and optional LoRAs. The saved workflow references these filenames:

| Component | Saved selection | Location |
| --- | --- | --- |
| Checkpoint | CyberRealistic_PonySemi_V6.safetensors | models/checkpoints |
| OpenPose ControlNet | xinsir-openpose-sdxl.safetensors | models/controlnet |
| Upscale model | 4x-UltraSharp.pt | models/upscale_models |
| Face detector | face_yolov8m.pt | models/ultralytics/bbox |
| SAM | sam_vit_b_01ec64.pth | models/sams |

For OpenPose, DWPose also requires its detection and pose-estimation weights. Install the required node packs and select available model files before running. Load your own reference or inpainting image and paint the mask using ComfyUI's Mask Editor.

The published workflow has empty user prompts, unselected LoRAs, reset seed history, and cleared temporary preview references. Model filenames are retained as configuration examples.

### Workflow interface

The package includes three mode buttons with an active-state highlight, reactive prompt and image-loader colors, grouped settings, mode-dependent fields and preview titles. These enhancements target the supplied Bazil EasyUse workflow and its standard canvas interface. Restart ComfyUI after installation and hard-refresh the browser with Ctrl+F5.

## Credits

Workflow assembled and customized by **Bazil**, with AI-assisted development. The compact Settings layout was inspired by **DaSiWa DarkArts**. Model inference and detail processing are provided by ComfyUI and the node packs linked above.

## Distribution status

This repository supports installation by Git URL or ZIP. Publication to **Comfy Registry** and discovery through Manager search are pending.

## Feedback

When reporting an issue, include your ComfyUI version, node-pack versions, selected mode and relevant error message. Review shared workflows and logs for personal information before posting.
