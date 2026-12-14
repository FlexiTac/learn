# Lesson 1.6's data samples

These scripts rebuild the three recorded demonstrations that Lesson 1.6 plays frame by frame
(`src/widgets/robot-learning/sample.ts`). They write `public/media/robot-learning/sample-{lawn,aloha,rummy}.*`.
They use only Python's standard library (no numpy) and, for the camera frames, headless Chrome through
`playwright-core` (`PW` = its path). The data comes from the internet, so run the Python with `-I`, and keep the
downloads in their own folder, away from these scripts.

## Touch in the Wild (the handheld gripper)

The data is from the dataset `binghaohuang-robot/touch_in_the_wild-dataset` on Hugging Face (MIT licence). It is in
the UMI zarr format: `data/camera0_rgb` holds 224 × 224 JPEG XL frames and `data/camera0_tactile` holds float32
12 × 64 maps (left pad in columns 0–31, right pad in 32–63). The rate is 59.94 Hz.

```sh
curl -L -o lawn.zarr.zip https://huggingface.co/datasets/binghaohuang-robot/touch_in_the_wild-dataset/resolve/main/in_the_wild_data/lawn/dataset.zarr.zip
python3 -I titw_extract.py lawn.zarr.zip 3 ep3            # episode 3: a ball held, then thrown
PW=.../node_modules/playwright-core node titw_pack.mjs ep3 ../../public/media/robot-learning/sample-lawn 12 0.72
```

Chrome 158 decodes the JPEG XL frames. The atlas is a webp.

`zipdir.py` and `zipget.py` read single entries of a remote zip with range requests. They are useful for looking at a
large file before downloading it.

## VT-Refine (the robots, taught by teleoperation)

The data is VT-Refine's pre-training data (CC BY-NC 4.0). It is a 909 MB `vt-refine_data.tar.gz` on Google Drive, id
`1es4Vh0QTSco1kyDwHobIcL0uxAvo1RBf`, from `data/fetch_vt-refine_data.sh` in github.com/NVlabs/vt-refine. Stream it and
keep only the two task folders:

```sh
curl -L "https://drive.usercontent.google.com/download?id=1es4Vh0QTSco1kyDwHobIcL0uxAvo1RBf&export=download&confirm=t" \
  | python3 -I tarlist.py 100000 x aloha-00581/ srl_rummy-00186/
python3 -I vt_extract.py x/aloha-00581__train.npz 0 ../../public/media/robot-learning/sample-aloha 2
python3 -I vt_extract.py x/srl_rummy-00186__train.npz 8 ../../public/media/robot-learning/sample-rummy 2
```

The tasks are `aloha-00581` (nut and bolt on the table-top robot, which a person drives with a second pair of arms)
and `srl_rummy-00186` (peg in hole on the semi-humanoid, which a person drives with a VR headset). Each `train.npz`
holds plain arrays. `npz.py` reads them and refuses object (pickle) arrays. Never load `normalization.pth` (a pickle).

The arrays are:
- `point_cloud`: [N][3][512], the camera's points.
- `tactile_points`: [N][4][pads × points], holding x, y, z and the reading. On the table-top robot each pad is 12 × 32
  points 2 mm apart. On the semi-humanoid each pad is 8 × 16 points 3 mm apart. Both are stored column by column.
- `joint_states`: [N][16].
- `actions`: [N][16].
- `traj_lengths`: the length of each demonstration.
