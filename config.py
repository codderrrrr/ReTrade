from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database Configuration
    DB_USER: str = "root"
    DB_PASSWORD: str = "%40Wlanad88c7"
    DB_HOST: str = "localhost"
    DB_PORT: str = "3306" # Default MySQL port
    DB_NAME: str = "ReTrade"
    
    # Security / Auth Configuration
    SECRET_KEY: str ="Hello world this is a secret key for jwt token"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Application Config
    DEBUG_MODE: bool = False

    @property
    def DATABASE_URL(self) -> str:
        """
        Constructs the SQLAlchemy connection string dynamically.
        Using mysql+pymysql driver.
        """
        return f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    class Config:
        env_file = ".env"
        case_sensitive = True

# Singleton instance of settings
settings = Settings()