import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

def get_student(roll):
    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME")
    )
    cursor = connection.cursor(dictionary=True)
    cursor.execute("SELECT id, name, roll, face_trained FROM students WHERE roll = %s", (roll,))
    student = cursor.fetchone()
    cursor.close()
    connection.close()
    return student

roll = "2300320130186"
student = get_student(roll)
if student:
    print(f"Student found: {student}")
else:
    print("Student not found.")
