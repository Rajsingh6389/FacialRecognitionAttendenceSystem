from capture_faces import capture_face

try:
    capture_face(1)
except Exception as e:
    import traceback
    traceback.print_exc()
