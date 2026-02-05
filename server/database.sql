-- Database structure for aixanuz_certipro_db
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
    setting_key VARCHAR(50) PRIMARY KEY,
    setting_value LONGTEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS participants (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(50) PRIMARY KEY,
    code VARCHAR(50),
    name VARCHAR(255) NOT NULL,
    cycleType VARCHAR(255),
    studyType VARCHAR(100),
    hours INT DEFAULT 0,
    credits INT DEFAULT 0,
    departmentHead VARCHAR(255),
    extraInfo TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS certificates (
    id VARCHAR(50) PRIMARY KEY,
    participantId VARCHAR(50),
    courseId VARCHAR(50),
    issueDate DATE,
    startDate DATE,
    endDate DATE,
    uniqueHash VARCHAR(100) UNIQUE,
    certSeries VARCHAR(20),
    certNumber VARCHAR(50),
    serialNumber VARCHAR(100),
    diplomaSeries VARCHAR(20),
    diplomaNumber VARCHAR(50),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participantId) REFERENCES participants(id) ON DELETE CASCADE,
    FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;