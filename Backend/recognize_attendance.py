import cv2
import sys
import os
from database import get_db

# ===============================
# CHECK ARGUMENT
# ===============================
if len(sys.argv) != 2:
    print("Usage: python attendance_live.py <lecture_id>")
    sys.exit(1)

lecture_id = int(sys.argv[1])

# ===============================
# CHECK MODEL
# ===============================
if not os.path.exists("trainer/model.yml"):
    print("❌ Model not trained!")
    sys.exit(1)

recognizer = cv2.face.LBPHFaceRecognizer_create()
recognizer.read("trainer/model.yml")

face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)

# ===============================
# DB CONNECTION
# ===============================
db, cursor = get_db()

cursor.execute("SELECT id FROM lectures WHERE id=%s", (lecture_id,))
if cursor.fetchone() is None:
    print("❌ Invalid lecture ID")
    sys.exit(1)

print(f"✅ Starting attendance for Lecture ID: {lecture_id}")

# ===============================
# CAMERA
# ===============================
# Try multiple camera indices (0, 1, 2)
cap = None
for index in [0, 1, 2]:
    print(f"[INFO] Trying Camera Index {index}...")
    cap = cv2.VideoCapture(index)
    if cap.isOpened():
        print(f"[SUCCESS] Camera found at index {index}")
        break
    else:
        if cap:
            cap.release()
        cap = None

if cap is None or not cap.isOpened():
    print("❌ Camera not accessible")
    sys.exit(1)

marked_cache = set()

# 🔥 Better LBPH threshold
CONFIDENCE_THRESHOLD = 95

while True:
    ret, frame = cap.read()
    if not ret:
        break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray = cv2.equalizeHist(gray)

    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=6,
        minSize=(120, 120)  # bigger face → better accuracy
    )

    for (x, y, w, h) in faces:

        # Slight padding for better recognition
        padding = 20
        x1 = max(0, x - padding)
        y1 = max(0, y - padding)
        x2 = min(gray.shape[1], x + w + padding)
        y2 = min(gray.shape[0], y + h + padding)

        face = gray[y1:y2, x1:x2]
        face = cv2.resize(face, (200, 200))
        face = cv2.equalizeHist(face)

        try:
            student_id, confidence = recognizer.predict(face)
        except:
            continue

        print(f"ID: {student_id} | Confidence: {round(confidence,2)}")

        label = "Unknown"
        color = (0, 0, 255)

        # 🔥 LOWER = BETTER MATCH
        if confidence < CONFIDENCE_THRESHOLD:

            cursor.execute(
                "SELECT name, roll, face_trained FROM students WHERE id=%s",
                (student_id,)
            )
            student = cursor.fetchone()

            if student:
                name, roll, face_trained = student

                if face_trained == 1:
                    label = f"{name} ({roll}) | {round(confidence,1)}"
                    color = (0, 255, 0)

                    # Check if already marked
                    cursor.execute("""
                        SELECT id FROM attendance
                        WHERE student_id=%s AND lecture_id=%s
                    """, (student_id, lecture_id))

                    if not cursor.fetchone() and student_id not in marked_cache:
                        cursor.execute("""
                            INSERT INTO attendance
                            (student_id, lecture_id, time, confidence)
                            VALUES (%s,%s,CURTIME(),%s)
                        """, (student_id, lecture_id, float(confidence)))
                        db.commit()

                        marked_cache.add(student_id)
                        print(f"✅ MARKED: {name}")

        # Draw box
        cv2.rectangle(frame, (x, y), (x+w, y+h), color, 2)

        # Label background
        cv2.rectangle(frame, (x, y - 35), (x+w, y), color, -1)

        cv2.putText(
            frame,
            label,
            (x + 5, y - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 0, 0),
            2
        )

    # cv2.imshow("Live Attendance (ESC to exit)", frame)

    # if cv2.waitKey(1) & 0xFF == 27:
    #     break

# ===============================
# CLEANUP
# ===============================
cap.release()
cv2.destroyAllWindows()
cursor.close()
db.close()

print("✅ Attendance session ended")