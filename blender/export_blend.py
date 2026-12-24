"""Re-export a fighter you edited by hand in Blender.
   Inside Blender:  Scripting tab, open this file, Run Script (exports the open .blend)
   Command line:    python3 export_blend.py khuder.blend     (needs `pip install bpy`)
Then run  node pack.mjs  to refresh assets/."""
import bpy, sys, os
arg = [a for a in sys.argv[1:] if a.endswith('.blend')]
if arg: bpy.ops.wm.open_mainfile(filepath=os.path.abspath(arg[0]))
src = bpy.data.filepath; name = os.path.splitext(os.path.basename(src))[0]
out = os.path.join(os.path.dirname(src), '..', 'glb_raw', name + '.glb')
bpy.ops.export_scene.gltf(filepath=os.path.abspath(out), export_format='GLB', export_animations=name != 'props', export_animation_mode='ACTIONS', export_force_sampling=True, export_frame_step=2,
    export_anim_slide_to_zero=True, export_optimize_animation_size=True, export_def_bones=False, export_frame_range=False, export_vertex_color='ACTIVE', export_extras=True, export_yup=True, export_skins=True, export_morph=False)
print('exported', os.path.abspath(out))
