-- Safe to run again: existing tables and their rows are left as they are.
CREATE TABLE IF NOT EXISTS userdb (
    user_Id INT AUTO_INCREMENT PRIMARY KEY,
    Email VARCHAR(190) NOT NULL UNIQUE,
    Password VARCHAR(100) NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    Role VARCHAR(20) NOT NULL DEFAULT 'User'
) DEFAULT CHARSET = utf8mb4;

CREATE TABLE IF NOT EXISTS resumes (
    user_id INT NOT NULL,
    id VARCHAR(40) NOT NULL,
    data MEDIUMTEXT NOT NULL,
    updated_at BIGINT NOT NULL,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, id)
) DEFAULT CHARSET = utf8mb4;
