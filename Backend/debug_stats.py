import sys
import os
sys.path.append(os.getcwd())
from database import get_db

def test_stats():
    db, cursor = get_db(dictionary=True)
    try:
        print("Testing stats query...")
        
        cursor.execute("SELECT COUNT(*) AS total FROM students")
        print("Students count:", cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(DISTINCT faculty) AS total FROM lectures")
        print("Teachers count:", cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(*) AS total FROM lectures WHERE lecture_date = CURDATE()")
        print("Today lectures count:", cursor.fetchone()["total"])

        cursor.execute("SELECT COUNT(*) AS total FROM lectures")
        print("Total lectures count:", cursor.fetchone()["total"])

        stats_query = """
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
        """
        cursor.execute(stats_query)
        row = cursor.fetchone()
        print("Avg Attendance:", row["avg_pct"])

    except Exception as e:
        print("ERROR:", e)
    finally:
        cursor.close()
        db.close()

if __name__ == "__main__":
    test_stats()
