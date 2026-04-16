import cv2
import os
import sys
import time
from database import get_db


def capture_face(student_id: int):

    # =============================
    # VERIFY STUDENT EXISTS
    # =============================
    db, cursor = get_db()
    cursor.execute("SELECT id FROM students WHERE id=%s", (student_id,))
    if cursor.fetchone() is None:
        cursor.close()
        db.close()
        raise Exception("Student not found in database")
    cursor.close()
    db.close()

    # =============================
    # PREPARE DATASET
    # =============================
    dataset_path = os.path.join("dataset", str(student_id))
    os.makedirs(dataset_path, exist_ok=True)

    for file in os.listdir(dataset_path):
        os.remove(os.path.join(dataset_path, file))

    face_detector = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )

    if face_detector.empty():
        raise Exception("Haar Cascade not loaded")

    # Try multiple camera indices (0, 1, 2)
    cap = None
    for index in [0, 1, 2]:
        print(f"[INFO] Trying Camera Index {index}...")
        cap = cv2.VideoCapture(index)
        if cap.isOpened():
            print(f"[SUCCESS] Camera found at index {index}")
            break
        else:
            cap.release()
            cap = None

    if cap is None:
        raise Exception("Camera not detected. Please ensure it's connected and not used by another app.")

    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

    TOTAL_IMAGES = 40
    count = 0
    last_capture_time = time.time()

    print("[INFO] Face capture started...")

    WINDOW_NAME = "Face Capture — Look at the camera (ESC to cancel)"
    cv2.namedWindow(WINDOW_NAME, cv2.WINDOW_NORMAL)
    # ✅ Force the window to the front on Windows
    cv2.setWindowProperty(WINDOW_NAME, cv2.WND_PROP_TOPMOST, 1)

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        faces = face_detector.detectMultiScale(
            gray,
            scaleFactor=1.1,
            minNeighbors=4,
            minSize=(60, 60)
        )

        face_count = len(faces)

        # UI PANEL
        cv2.rectangle(frame, (10, 10), (450, 100), (0, 0, 0), -1)

        cv2.putText(frame, f"Faces Detected: {face_count}",
                    (20, 35), cv2.FONT_HERSHEY_SIMPLEX,
                    0.7, (0, 255, 255), 2)

        cv2.putText(frame, f"Captured: {count}/{TOTAL_IMAGES}",
                    (20, 70), cv2.FONT_HERSHEY_SIMPLEX,
                    0.7, (0, 255, 0), 2)

        # Only capture when EXACTLY one face
        if face_count == 1:
            (x, y, w, h) = faces[0]

            current_time = time.time()

            if count < TOTAL_IMAGES and current_time - last_capture_time > 0.4:
                count += 1
                last_capture_time = current_time

                padding = 30
                x1 = max(0, x - padding)
                y1 = max(0, y - padding)
                x2 = min(gray.shape[1], x + w + padding)
                y2 = min(gray.shape[0], y + h + padding)

                face = gray[y1:y2, x1:x2]
                face = cv2.resize(face, (200, 200))
                face = cv2.equalizeHist(face)

                cv2.imwrite(f"{dataset_path}/{count}.jpg", face)

            cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)

        elif face_count > 1:
            cv2.putText(frame, "Only ONE face allowed!",
                        (20, 95), cv2.FONT_HERSHEY_SIMPLEX,
                        0.6, (0, 0, 255), 2)

        # ✅ Show live camera window (always on top)
        cv2.imshow(WINDOW_NAME, frame)

        key = cv2.waitKey(1) & 0xFF

        # ESC to cancel
        if key == 27:
            print("[INFO] Capture cancelled by user.")
            break

        # Auto-stop once enough images captured
        if count >= TOTAL_IMAGES:
            print(f"[SUCCESS] Captured {count} images. Closing camera.")
            break

    cap.release()
    cv2.destroyAllWindows()

    if count == 0:
        raise Exception("No face captured")

    # Reset train flag
    db, cursor = get_db()
    cursor.execute("UPDATE students SET face_trained=0 WHERE id=%s", (student_id,))
    db.commit()
    cursor.close()
    db.close()

    return True


# ==================================================
# ENTRY POINT — called as subprocess by the API
# Usage: python capture_faces.py <student_id>
# ==================================================
if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python capture_faces.py <student_id>")
        sys.exit(1)

    try:
        student_id = int(sys.argv[1])
        capture_face(student_id)
        print("[DONE] Face capture complete.")
        sys.exit(0)
    except Exception as e:
        print(f"[ERROR] {e}")
        sys.exit(1)