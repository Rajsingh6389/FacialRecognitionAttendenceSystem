import cv2
import numpy as np
import os
from PIL import Image
from database import get_db   # secure DB import

# ==========================================
# CONSTANTS
# ==========================================
DATASET_PATH = "dataset"
MODEL_PATH = "trainer/model.yml"

# ==========================================
# CHECK DATASET
# ==========================================
if not os.path.exists(DATASET_PATH):
    print("❌ Dataset folder not found")
    exit()

os.makedirs("trainer", exist_ok=True)

# ==========================================
# LOAD FACE RECOGNIZER (TUNED PARAMETERS)
# ==========================================
recognizer = cv2.face.LBPHFaceRecognizer_create(
    radius=1,
    neighbors=8,
    grid_x=8,
    grid_y=8
)

detector = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

faces = []
ids = []

print("[INFO] Training started...")

student_folders = [
    f for f in os.listdir(DATASET_PATH)
    if os.path.isdir(os.path.join(DATASET_PATH, f))
]

if not student_folders:
    print("❌ No student folders found")
    exit()

# ==========================================
# READ DATASET
# ==========================================
for idx, student_id in enumerate(student_folders, start=1):

    folder_path = os.path.join(DATASET_PATH, student_id)
    print(f"[INFO] Processing student {student_id} ({idx}/{len(student_folders)})")

    for image_name in os.listdir(folder_path):

        img_path = os.path.join(folder_path, image_name)

        try:
            img = Image.open(img_path).convert("L")
        except:
            continue

        img_np = np.array(img, "uint8")

        # Improve lighting normalization
        img_np = cv2.equalizeHist(img_np)

        detected_faces = detector.detectMultiScale(
            img_np,
            scaleFactor=1.2,
            minNeighbors=5,
            minSize=(100, 100)
        )

        for (x, y, w, h) in detected_faces:
            face = img_np[y:y+h, x:x+w]

            # Resize for consistency
            face = cv2.resize(face, (200, 200))

            faces.append(face)
            ids.append(int(student_id))

# ==========================================
# TRAIN MODEL
# ==========================================
if len(faces) == 0:
    print("❌ No faces detected. Training aborted.")
    exit()

recognizer.train(faces, np.array(ids))
recognizer.save(MODEL_PATH)

print("✅ Model trained successfully")
print(f"📊 Total Faces Used: {len(faces)}")
print(f"👨‍🎓 Students Trained: {len(set(ids))}")

# ==========================================
# UPDATE DATABASE
# ==========================================
try:
    db, cursor = get_db()

    for sid in set(ids):
        cursor.execute(
            "UPDATE students SET face_trained = 1 WHERE id = %s",
            (sid,)
        )

    db.commit()
    cursor.close()
    db.close()

    print("✅ Database updated: face_trained = 1")

except Exception as e:
    print("⚠ Database update failed:", e)