FROM python:3.11-slim

WORKDIR /app

# Geliştirme araçlarını kurma
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Bağımlılıkları kopyala ve yükle
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Eksik paketleri yükle - Railway için kritik
RUN pip install --no-cache-dir gunicorn==21.2.0

# Ortam değişkenlerini tanımla
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Uygulama kodunu kopyala
COPY . .

# Statik dizinleri oluştur
RUN mkdir -p app/static/uploads

# Railway için dinamik port kullanımı
EXPOSE ${PORT:-8000}

# Prodüksiyon sunucusu başlat
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080", "--forwarded-allow-ips", "*"] 