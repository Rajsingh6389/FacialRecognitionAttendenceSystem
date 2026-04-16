import os
import mysql.connector
from dotenv import load_dotenv

load_dotenv()

def get_db(dictionary=False):
    connection = mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        connection_timeout=5
    )

    if dictionary:
        return connection, connection.cursor(dictionary=True)
    else:
        return connection, connection.cursor()