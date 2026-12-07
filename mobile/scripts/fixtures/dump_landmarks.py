import sys, json, cv2, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
d = sys.argv[1]
opts = vision.HandLandmarkerOptions(base_options=BaseOptions(model_asset_path=d+'/hand_landmarker.task'), num_hands=2, min_hand_detection_confidence=0.5)
lm = vision.HandLandmarker.create_from_options(opts)
cases = {'thumb_up':1,'pointing_up':1,'pointing_up_rotated':1,'victory':2,'fist':0,'right_hands':10,'left_hands':10}
out = []
for name, exp in cases.items():
    base = cv2.imread(f'{d}/{name}.jpg')
    variants = {'orig': base, 'mirror': cv2.flip(base, 1), 'rot90': cv2.rotate(base, cv2.ROTATE_90_CLOCKWISE), 'rot180': cv2.rotate(base, cv2.ROTATE_180)}
    for vn, arr in variants.items():
        path = f'{d}/_v_{name}_{vn}.png'; cv2.imwrite(path, arr)
        img = mp.Image.create_from_file(path)
        r = lm.detect(img)
        out.append({'name': f'{name}/{vn}', 'exp': exp, 'world': [[{'x':p.x,'y':p.y,'z':p.z} for p in h] for h in r.hand_world_landmarks]})
print(json.dumps(out))
