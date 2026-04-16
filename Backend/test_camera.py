import cv2
import os

def test():
    print("Testing Face Detector...")
    xml_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    print(f"Path: {xml_path}")
    face_detector = cv2.CascadeClassifier(xml_path)
    if face_detector.empty():
        print("Error: Face detector is empty!")
    else:
        print("Success: Face detector loaded.")

    print("\nTesting Camera...")
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("Error: Camera not detected!")
    else:
        print("Success: Camera opened.")
        ret, frame = cap.read()
        if ret:
            print("Success: Captured a frame.")
        else:
            print("Error: Could not read frame.")
        cap.release()

if __name__ == "__main__":
    test()
