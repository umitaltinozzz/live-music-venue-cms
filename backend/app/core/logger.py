import logging
import sys
from logging.handlers import RotatingFileHandler
import os
from pathlib import Path

# Log klasÃ¶rÃ¼ oluÅŸtur
logs_dir = Path("logs")
logs_dir.mkdir(exist_ok=True)

# Logger yapÄ±landÄ±rmasÄ±
def setup_logger(name, log_file=None, level=logging.INFO):
    """UygulamanÄ±n loggerlayÄ±cÄ±sÄ±nÄ± kurar"""
    
    # Ana logger oluÅŸtur
    logger = logging.getLogger(name)
    logger.setLevel(level)
    
    # Zaten handler varsa ekleme (duplicate Ã¶nleme)
    if logger.handlers:
        return logger
        
    # Console handler formatÄ±
    console_format = logging.Formatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(console_format)
    console_handler.setLevel(logging.INFO)
    logger.addHandler(console_handler)
    
    # Dosya handler (eÄŸer log dosyasÄ± belirtilmiÅŸse)
    if log_file:
        file_format = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        file_handler = RotatingFileHandler(
            os.path.join(logs_dir, log_file),
            maxBytes=10485760,  # 10MB
            backupCount=10
        )
        file_handler.setFormatter(file_format)
        file_handler.setLevel(logging.INFO)
        logger.addHandler(file_handler)
    
    return logger

# Ana uygulama loggerlayÄ±cÄ±sÄ±
app_logger = setup_logger("live_music_venue", "app.log")

# Hata loggerlayÄ±cÄ±sÄ± (geliÅŸmiÅŸ bilgilerle)
error_logger = setup_logger("live_music_venue.error", "error.log", logging.ERROR)

# Production modunda loglarÄ±n ekrana basÄ±lmamasÄ± iÃ§in yardÄ±mcÄ± fonksiyon
def configure_prod_logging():
    """Production modunda loglarÄ±n konsola basÄ±lmamasÄ±nÄ± saÄŸlar"""
    root = logging.getLogger()
    
    # Mevcut console handlerlarÄ± bul ve kaldÄ±r
    for handler in root.handlers[:]:
        if isinstance(handler, logging.StreamHandler) and handler.stream == sys.stdout:
            root.removeHandler(handler)
    
    # Sadece error seviyesinde console log
    handler = logging.StreamHandler(sys.stdout)
    handler.setLevel(logging.ERROR)
    formatter = logging.Formatter('%(levelname)s: %(message)s')
    handler.setFormatter(formatter)
    root.addHandler(handler) 
