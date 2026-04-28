# Live Music Venue CMS Backend API

## Dosya YÃ¼kleme KÄ±lavuzu (Hata Ã‡Ã¶zÃ¼mÃ¼)

FastAPI'de multipart/form-data ile dosya yÃ¼klemelerinde sorunlar yaÅŸandÄ±ÄŸÄ±ndan, dosya yÃ¼klemeleri iÃ§in aÅŸaÄŸÄ±daki iki adÄ±mlÄ± yaklaÅŸÄ±mÄ± kullanÄ±n:

### 1. AdÄ±m: DosyayÄ± YÃ¼kleyin

Ã–nce dosyanÄ±zÄ± `/api/v1/uploads` endpoint'ine yÃ¼kleyin:

```javascript
// JavaScript/TypeScript Ã¶rneÄŸi
const formData = new FormData();
formData.append('file', fileObject); // fileObject bir File nesnesi
formData.append('folder', 'artists'); // veya 'events', 'hero-media' gibi

// Ä°steÄŸi yapÄ±n
const response = await axios.post('https://your-api.com/api/v1/uploads', formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});

// URL'yi alÄ±n
const fileUrl = response.data.file_url;
```

### 2. AdÄ±m: Form Verilerini GÃ¶nderin

Dosya URL'sini aldÄ±ktan sonra, diÄŸer form verilerinizi `/api/v1/artists/json` veya `/api/v1/events/json` endpoint'ine gÃ¶nderin:

```javascript
// SanatÃ§Ä± Ã¶rneÄŸi
const artistData = {
  name: 'SanatÃ§Ä± AdÄ±',
  image_url: fileUrl // Ä°lk adÄ±mdan aldÄ±ÄŸÄ±nÄ±z URL
};

await axios.post('https://your-api.com/api/v1/artists/json', artistData);

// Etkinlik Ã¶rneÄŸi
const eventData = {
  title: 'Etkinlik AdÄ±',
  artist: 'SanatÃ§Ä±',
  event_datetime: '2025-05-01T19:00:00',
  image_url: fileUrl,
  location: 'Mekan',
  ticket_url: 'https://bilet-linki.com'
};

await axios.post('https://your-api.com/api/v1/events/json', eventData);
```

Bu yaklaÅŸÄ±m, dosya yÃ¼kleme ve form gÃ¶nderimi iÅŸlemlerini ayÄ±rarak, FastAPI'nin dosya iÅŸleme sorunlarÄ±nÄ± aÅŸmanÄ±zÄ± saÄŸlar. Sadece gÃ¶rsel gÃ¼ncellemek iÃ§in de aynÄ± yÃ¶ntemi kullanabilirsiniz. 
