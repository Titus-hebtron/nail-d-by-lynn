export const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const KES = (n) => 'KES ' + Number(n).toLocaleString();

export const depositOf = (price) => Math.round((Number(price) || 0) * 0.2);

export const absUrl = (S, path) =>
  String((S && S.siteurl) || window.location.origin).replace(/\/+$/, '') + path;

export const COLORS = ['#f4a6c0', '#c7a5f0', '#f7c59f', '#9fd8c8', '#f08a9b', '#a9c4f5', '#e9d36f', '#d99ae0'];

export const SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export const today = () => new Date().toISOString().slice(0, 10);

export const wa = (num, msg) =>
  `https://wa.me/${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;

export const taken = (S, d, t) =>
  S.bookings.some((b) => b.date === d && b.time === t && b.status !== 'Cancelled') ||
  S.blockedSlots.includes(d + '|' + t);

export function readImg(f) {
  return new Promise((resolve) => {
    if (!f) return resolve(null);
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 800 / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = im.width * k;
        c.height = im.height * k;
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.8));
      };
      im.onerror = () => resolve(null);
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
}

export function loadCust() {
  try {
    return { name: '', phone: '', notes: '', ...JSON.parse(localStorage.getItem('spa_cust') || '{}') };
  } catch {
    return { name: '', phone: '', notes: '' };
  }
}

export function downloadIcs(b) {
  const pad = (n) => String(n).padStart(2, '0');
  const [Y, M, D] = String(b.date).split('-').map(Number);
  const [h, m] = String(b.time).split(':').map(Number);
  const start = `${Y}${pad(M)}${pad(D)}T${pad(h)}${pad(m)}00`;
  const ed = new Date(Y, M - 1, D, h, m + 60);
  const end = `${ed.getFullYear()}${pad(ed.getMonth() + 1)}${pad(ed.getDate())}T${pad(ed.getHours())}${pad(ed.getMinutes())}00`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nail\'d by lynn//EN',
    'BEGIN:VEVENT',
    `UID:${b.id || Date.now()}@naildbylynn`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    "SUMMARY:Nail Appointment \u2014 Nail'd by lynn",
    'LOCATION:Jael\u2019s Salon\\, Kenyatta Road',
    `DESCRIPTION:Booking #${b.id}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your nail appointment is tomorrow',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Your nail appointment is in 2 hours',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `naild-booking-${b.id || 'appointment'}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function saveCust(c) {
  try {
    localStorage.setItem('spa_cust', JSON.stringify(c));
  } catch {}
}

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

export const SERVICE_PHOTOS = {
  1: U('photo-1604902396830-aca29e19b067'),
  2: U('photo-1610992015732-2449b76344bc'),
  3: U('photo-1633681926035-ec1ac984418a'),
  4: U('photo-1519014816548-bf5fe059798b'),
  5: U('photo-1607779097040-26e80aa78e66'),
  6: U('photo-1595476108010-b4d1f102b1b1'),
};

export const PRODUCT_PHOTOS = {
  1: U('photo-1596462502278-27bfdc403348'),
  2: U('photo-1556228578-8c89e6adf883'),
  3: U('photo-1512496015851-a90fb38ba796'),
  4: U('photo-1571781926291-c477ebfd024b'),
  5: U('photo-1608248543803-ba4f8c70ae0b'),
};