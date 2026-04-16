from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, constr
from database import get_db

import cv2
import os
import sys
import subprocess
import numpy as np
from PIL import Image

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================================================
# MODELS
# ==================================================

class Student(BaseModel):
    name: constr(strip_whitespace=True, min_length=1)
    roll: constr(strip_whitespace=True, min_length=1)
    course: constr(strip_whitespace=True, min_length=1)
    batch: constr(strip_whitespace=True, min_length=1)
    department: constr(strip_whitespace=True, min_length=1)
    section: constr(strip_whitespace=True, min_length=1)

class Lecture(BaseModel):
    subject: constr(strip_whitespace=True, min_length=1)
    faculty: constr(strip_whitespace=True, min_length=1)
    course: constr(strip_whitespace=True, min_length=1)
    department: constr(strip_whitespace=True, min_length=1)
    batch: constr(strip_whitespace=True, min_length=1)
    section: constr(strip_whitespace=True, min_length=1)

@app.post("/add-student")
def add_student(student: Student):
    db, cursor = get_db()
    try:
        cursor.execute("""
            INSERT INTO students
            (name, roll, course, batch, department, section, face_trained)
            VALUES (%s,%s,%s,%s,%s,%s,0)
        """, (
            student.name,
            student.roll,
            student.course,
            student.batch,
            student.department,
            student.section
        ))
        db.commit()
        return {"student_id": cursor.lastrowid}
    except Exception as e:
        raise HTTPException(400, str(e))
    finally:
        cursor.close()
        db.close()

# ==================================================
# CAPTURE FACE (FIXED)
# ==================================================

@app.post("/capture-face/{student_id}")
def capture_face_api(student_id: int):

    db, cursor = get_db()
    cursor.execute("SELECT id FROM students WHERE id=%s", (student_id,))
    if cursor.fetchone() is None:
        cursor.close()
        db.close()
        raise HTTPException(400, "Student not found")
    cursor.close()
    db.close()

    try:
        # ✅ Run as a subprocess so OpenCV GUI works on Windows
        # (cv2.imshow requires the main thread of a process, not a uvicorn worker)
        script_path = os.path.join(os.path.dirname(__file__), "capture_faces.py")
        result = subprocess.run(
            [sys.executable, script_path, str(student_id)],
            cwd=os.path.dirname(__file__),
            timeout=120,          # 2-minute hard limit
        )
        if result.returncode != 0:
            raise HTTPException(500, "Face capture failed or was cancelled")
        return {"message": "Face capture completed"}
    except subprocess.TimeoutExpired:
        raise HTTPException(500, "Face capture timed out after 2 minutes")
    except Exception as e:
        raise HTTPException(500, str(e))

# ==================================================
# GET TODAY'S LECTURES
# ==================================================

@app.get("/lectures/today")
def get_today_lectures():
    db, cursor = get_db(dictionary=True)

    cursor.execute("""
        SELECT id, subject, faculty, course, department, batch, section
        FROM lectures
        WHERE lecture_date = CURDATE()
        ORDER BY start_time DESC
    """)

    lectures = cursor.fetchall()

    cursor.close()
    db.close()

    return lectures

# ==================================================
# CREATE LECTURE
# ==================================================

@app.post("/create-lecture")
def create_lecture(lecture: Lecture):
    db, cursor = get_db()
    try:
        cursor.execute("""
            INSERT INTO lectures
            (subject, faculty, course, department, batch, section, lecture_date, start_time)
            VALUES (%s,%s,%s,%s,%s,%s,CURDATE(),CURTIME())
        """, (
            lecture.subject,
            lecture.faculty,
            lecture.course,
            lecture.department,
            lecture.batch,
            lecture.section
        ))
        db.commit()
        return {"lecture_id": cursor.lastrowid}
    finally:
        cursor.close()
        db.close()

# ==================================================
# TRAIN MODEL
# ==================================================

@app.post("/train-model")
def train_model():

    if not os.path.exists("dataset"):
        raise HTTPException(400, "Dataset folder not found")

    recognizer = cv2.face.LBPHFaceRecognizer_create()
    detector = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )

    faces = []
    ids = []

    for student_id in os.listdir("dataset"):
        folder = f"dataset/{student_id}"
        if not os.path.isdir(folder):
            continue

        for img in os.listdir(folder):
            path = f"{folder}/{img}"

            img_np = np.array(Image.open(path).convert("L"), "uint8")
            img_np = cv2.equalizeHist(img_np)

            detected = detector.detectMultiScale(img_np)

            for (x, y, w, h) in detected:
                face = img_np[y:y+h, x:x+w]
                face = cv2.resize(face, (200, 200))
                faces.append(face)
                ids.append(int(student_id))

    if not faces:
        raise HTTPException(400, "No face data found")

    os.makedirs("trainer", exist_ok=True)
    recognizer.train(faces, np.array(ids))
    recognizer.save("trainer/model.yml")

    db, cursor = get_db()
    for sid in set(ids):
        cursor.execute(
            "UPDATE students SET face_trained=1 WHERE id=%s",
            (sid,)
        )
    db.commit()
    cursor.close()
    db.close()

    return {
        "message": "Model trained successfully",
        "students_trained": len(set(ids)),
        "faces_used": len(faces)
    }

# ==================================================
# GET UNTRAINED STUDENTS
# ==================================================

@app.get("/students/untrained")
def get_untrained_students():
    db, cursor = get_db(dictionary=True)
    cursor.execute("""
        SELECT id, name, roll, course, department, batch, section
        FROM students
        WHERE face_trained = 0
    """)
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data

# ==================================================
# MARK ATTENDANCE
# ==================================================

@app.post("/mark-attendance/{lecture_id}")
def mark_attendance(lecture_id: int):

    if not os.path.exists("trainer/model.yml"):
        raise HTTPException(400, "Model not trained")

    db, cursor = get_db()

    cursor.execute("SELECT id FROM lectures WHERE id=%s", (lecture_id,))
    if cursor.fetchone() is None:
        cursor.close()
        db.close()
        raise HTTPException(400, "Invalid lecture ID")

    recognizer = cv2.face.LBPHFaceRecognizer_create()
    recognizer.read("trainer/model.yml")

    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )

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
        cursor.close()
        db.close()
        raise HTTPException(500, "Camera not accessible. High probability another process (like the browser or Zoom) is using it.")

    marked_cache = set()

    CONFIDENCE_THRESHOLD = 120  # 🔥 realistic threshold

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gray = cv2.equalizeHist(gray)

        faces = face_cascade.detectMultiScale(gray, 1.1, 5)

        for (x, y, w, h) in faces:

            padding = 20
            x1 = max(0, x - padding)
            y1 = max(0, y - padding)
            x2 = min(gray.shape[1], x + w + padding)
            y2 = min(gray.shape[0], y + h + padding)

            face = gray[y1:y2, x1:x2]
            face = cv2.resize(face, (200, 200))
            face = cv2.equalizeHist(face)

            student_id, confidence = recognizer.predict(face)

            print("Predicted ID:", student_id)
            print("Confidence:", confidence)

            label = "Unknown"
            color = (0, 0, 255)

            if confidence < CONFIDENCE_THRESHOLD:

                cursor.execute("""
                    SELECT name, roll, face_trained
                    FROM students
                    WHERE id=%s
                """, (student_id,))

                student = cursor.fetchone()

                if student:
                    name, roll, face_trained = student

                    if face_trained == 1:
                        label = f"{name} ({roll})"
                        color = (0, 255, 0)

                        cursor.execute("""
                            INSERT IGNORE INTO attendance
                            (student_id, lecture_id, time, confidence)
                            VALUES (%s,%s,CURTIME(),%s)
                        """, (student_id, lecture_id, float(confidence)))

                        db.commit()

                        marked_cache.add(student_id)
                        print("MARKED:", name)

            # Draw rectangle
            cv2.rectangle(frame, (x,y), (x+w,y+h), color, 2)

            # Label background
            cv2.rectangle(frame, (x, y-30), (x+w, y), color, -1)

            # Text
            cv2.putText(
                frame,
                label,
                (x+5, y-8),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0,0,0),
                2
            )

        # cv2.imshow("Attendance (ESC to exit)", frame)

        # if cv2.waitKey(1) & 0xFF == 27:
        #     break
        
        # Add a timeout or a way to stop the session (e.g. after 30 seconds)
        # For now, let's just run for a fixed number of frames or until stopped
        # But since this is a while True, let's add a safety break or limit
        
        # time.sleep(0.05)

    cap.release()
    cv2.destroyAllWindows()
    cursor.close()
    db.close()

    return {"message": "Attendance session ended"}

# ==================================================
# DASHBOARD
# ==================================================

@app.get("/dashboard/{lecture_id}")
def dashboard(lecture_id: int):

    db, cursor = get_db(dictionary=True)

    # 🔥 Get lecture details first
    cursor.execute("""
        SELECT course, department, batch, section
        FROM lectures
        WHERE id=%s
    """, (lecture_id,))

    lecture = cursor.fetchone()

    if not lecture:
        cursor.close()
        db.close()
        raise HTTPException(404, "Lecture not found")

    course = lecture["course"]
    department = lecture["department"]
    batch = lecture["batch"]
    section = lecture["section"]

    # 🔥 Filter students based on lecture details
    cursor.execute("""
        SELECT 
            s.id,
            s.name,
            s.roll,
            s.course,
            s.department,
            s.batch,
            s.section,
            IF(a.id IS NULL, 'Absent', 'Present') AS status,
            IFNULL(a.time, '-') AS time
        FROM students s
        LEFT JOIN attendance a
            ON s.id = a.student_id
            AND a.lecture_id = %s
        WHERE 
            s.course = %s
            AND s.department = %s
            AND s.batch = %s
            AND s.section = %s
    """, (lecture_id, course, department, batch, section))

    data = cursor.fetchall()

    cursor.close()
    db.close()

    return data


# ==========================================
# GET ALL LECTURES (for previous records)
# ==========================================

@app.get("/lectures/all")
def get_all_lectures():
    db, cursor = get_db(dictionary=True)

    cursor.execute("""
        SELECT id, subject, faculty,section, lecture_date, start_time,section
        FROM lectures
        ORDER BY lecture_date DESC, start_time DESC
    """)

    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data


@app.get("/students/{student_id}")
def get_student(student_id: int):
    db, cursor = get_db(dictionary=True)

    cursor.execute("""
        SELECT id, name, roll, course, department, batch, section, face_trained
        FROM students
        WHERE id=%s
    """, (student_id,))

    student = cursor.fetchone()

    cursor.close()
    db.close()

    if not student:
        raise HTTPException(404, "Student not found")

    return student

# ==================================================
# GET UNTRAINED STUDENTS (FILTERED BY BRANCH)
# ==================================================

@app.get("/students/untrained/filter")
def get_untrained_students_filtered(
    course: str,
    department: str,
    batch: str,
    section: str
):
    db, cursor = get_db(dictionary=True)

    cursor.execute("""
        SELECT 
            id,
            name,
            roll,
            course,
            department,
            batch,
            section,
            face_trained
        FROM students
        WHERE 
            face_trained = 0
            AND course = %s
            AND department = %s
            AND batch = %s
            AND section = %s
    """, (course, department, batch, section))

    data = cursor.fetchall()

    cursor.close()
    db.close()

    return data

# ==================================================
# GET UNTRAINED STUDENTS BY LECTURE ID
# ==================================================

@app.get("/students/untrained/lecture/{lecture_id}")
def get_untrained_by_lecture(lecture_id: int):

    db, cursor = get_db(dictionary=True)

    # Get lecture branch info
    cursor.execute("""
        SELECT course, department, batch, section
        FROM lectures
        WHERE id = %s
    """, (lecture_id,))

    lecture = cursor.fetchone()

    if not lecture:
        cursor.close()
        db.close()
        raise HTTPException(404, "Lecture not found")

    # Get untrained students matching lecture branch
    cursor.execute("""
        SELECT 
            id,
            name,
            roll,
            course,
            department,
            batch,
            section
        FROM students
        WHERE 
            face_trained = 0
            AND course = %s
            AND department = %s
            AND batch = %s
            AND section = %s
    """, (
        lecture["course"],
        lecture["department"],
        lecture["batch"],
        lecture["section"]
    ))

    students = cursor.fetchall()

    cursor.close()
    db.close()

    return students


# ==================================================
# ADMIN ENDPOINTS
# ==================================================

class StudentUpdate(BaseModel):
    name: constr(strip_whitespace=True, min_length=1)
    roll: constr(strip_whitespace=True, min_length=1)
    course: constr(strip_whitespace=True, min_length=1)
    batch: constr(strip_whitespace=True, min_length=1)
    department: constr(strip_whitespace=True, min_length=1)
    section: constr(strip_whitespace=True, min_length=1)

@app.get("/admin/stats")
def admin_stats():
    db, cursor = get_db(dictionary=True)
    try:
        cursor.execute("SELECT COUNT(*) AS total FROM students")
        total_students = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(DISTINCT faculty) AS total FROM lectures")
        total_teachers = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(*) AS total FROM lectures WHERE lecture_date = CURDATE()")
        today_lectures = cursor.fetchone()["total"]

        cursor.execute("SELECT COUNT(*) AS total FROM lectures")
        total_lectures = cursor.fetchone()["total"]

        cursor.execute("""
            SELECT
                ROUND(
                    100.0 * COUNT(a.id) /
                    NULLIF((
                        SELECT COUNT(*) FROM students s2
                        JOIN lectures l2 ON s2.course=l2.course AND s2.department=l2.department
                            AND s2.batch=l2.batch AND s2.section=l2.section
                    ), 0)
                , 1) AS avg_pct
            FROM attendance a
        """)
        row = cursor.fetchone()
        avg_attendance = row["avg_pct"] if row and row["avg_pct"] else 0

        cursor.execute("SELECT COUNT(*) AS total FROM students WHERE face_trained=1")
        trained_students = cursor.fetchone()["total"]

        return {
            "total_students": total_students,
            "total_teachers": total_teachers,
            "today_lectures": today_lectures,
            "total_lectures": total_lectures,
            "avg_attendance": float(avg_attendance),
            "trained_students": trained_students,
        }
    finally:
        cursor.close()
        db.close()


@app.get("/admin/students")
def admin_get_students(search: str = "", dept: str = "", batch: str = ""):
    db, cursor = get_db(dictionary=True)
    try:
        query = """
            SELECT id, name, roll, course, department, batch, section, face_trained
            FROM students
            WHERE 1=1
        """
        params = []
        if search:
            query += " AND (name LIKE %s OR roll LIKE %s)"
            params += [f"%{search}%", f"%{search}%"]
        if dept:
            query += " AND department = %s"
            params.append(dept)
        if batch:
            query += " AND batch = %s"
            params.append(batch)
        query += " ORDER BY name ASC"
        cursor.execute(query, params)
        return cursor.fetchall()
    finally:
        cursor.close()
        db.close()


@app.put("/admin/students/{student_id}")
def admin_update_student(student_id: int, student: StudentUpdate):
    db, cursor = get_db()
    try:
        cursor.execute("SELECT id FROM students WHERE id=%s", (student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(404, "Student not found")
        cursor.execute("""
            UPDATE students
            SET name=%s, roll=%s, course=%s, batch=%s, department=%s, section=%s
            WHERE id=%s
        """, (student.name, student.roll, student.course, student.batch,
              student.department, student.section, student_id))
        db.commit()
        return {"message": "Student updated"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, str(e))
    finally:
        cursor.close()
        db.close()


@app.delete("/admin/students/{student_id}")
def admin_delete_student(student_id: int):
    db, cursor = get_db()
    try:
        cursor.execute("SELECT id FROM students WHERE id=%s", (student_id,))
        if cursor.fetchone() is None:
            raise HTTPException(404, "Student not found")
        # Delete face dataset folder
        dataset_path = os.path.join(os.path.dirname(__file__), "dataset", str(student_id))
        if os.path.exists(dataset_path):
            import shutil
            shutil.rmtree(dataset_path)
        # Delete attendance records first (FK constraint)
        cursor.execute("DELETE FROM attendance WHERE student_id=%s", (student_id,))
        cursor.execute("DELETE FROM students WHERE id=%s", (student_id,))
        db.commit()
        return {"message": "Student deleted"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(400, str(e))
    finally:
        cursor.close()
        db.close()


@app.get("/admin/teachers")
def admin_get_teachers():
    db, cursor = get_db(dictionary=True)
    try:
        cursor.execute("""
            SELECT
                faculty AS name,
                COUNT(*) AS total_lectures,
                COUNT(DISTINCT department) AS departments,
                COUNT(DISTINCT subject) AS subjects,
                MAX(lecture_date) AS last_lecture
            FROM lectures
            GROUP BY faculty
            ORDER BY total_lectures DESC
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        db.close()


@app.get("/admin/lectures")
def admin_get_lectures():
    db, cursor = get_db(dictionary=True)
    try:
        cursor.execute("""
            SELECT
                l.id,
                l.subject,
                l.faculty,
                l.course,
                l.department,
                l.batch,
                l.section,
                l.lecture_date,
                l.start_time,
                COUNT(DISTINCT s.id) AS total_students,
                COUNT(DISTINCT a.student_id) AS present_students
            FROM lectures l
            LEFT JOIN students s
                ON s.course=l.course AND s.department=l.department
                AND s.batch=l.batch AND s.section=l.section
            LEFT JOIN attendance a ON a.lecture_id = l.id
            GROUP BY l.id
            ORDER BY l.lecture_date DESC, l.start_time DESC
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        db.close()