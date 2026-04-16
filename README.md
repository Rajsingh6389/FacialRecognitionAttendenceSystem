# SmartAttendence - Neural Biometric Attendance System

SmartAttendence is a cutting-edge facial recognition attendance system built with FastAPI, React (Vite), and OpenCV. It provides a premium, cyberpunk-themed interface for real-time biometric logging and attendance management.

## 🚀 Features

- **Real-time Face Detection**: High-performance face detection using Haar Cascades.
- **LBPH Face Recognition**: Robust training and recognition model.
- **Neural Dashboard**: A stunning, cyberpunk-themed UI for administrators.
- **automated Logging**: Instant attendance marking with confidence scoring.
- **Global Neural Map**: Centralized training system for all registered subjects.
- **CSV Export**: Export attendance registries for easy reporting.

## 🛠️ Technology Stack

- **Backend**: Python, FastAPI, OpenCV, MySQL.
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons.
- **Database**: MySQL.

## 🏁 Getting Started

### Prerequisites

- Python 3.8+
- Node.js & npm
- MySQL Server

### Backend Setup

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure your database in `.env`:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=smart_attendance
   ```
4. Start the server:
   ```bash
   uvicorn main:app --reload
   ```

### Frontend Setup

1. Navigate to the `Frontant` directory:
   ```bash
   cd Frontant
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🤝 Contributing

We welcome contributions from the community! Whether you're fixing a bug, adding a feature, or improving documentation, we'd love your help.

Please read our [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---
Built with ❤️ for the GSSoC Community.
