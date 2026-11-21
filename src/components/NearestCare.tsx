'use client';

import { useState } from 'react';
import type { Lang } from '@/lib/types';
import { GOV_HOSPITALS, type GovHospital } from '@/lib/hospitals';

/**
 * Nearest government hospital, ranked entirely on the device.
 *
 * No API, no key, no server of ours, and no coordinates leaving the browser:
 * the list is bundled with the app and the distance is worked out locally. The
 * Directions link opens a map search by hospital name, not by coordinates.
 */

interface Ranked extends GovHospital {
  km: number;
}

type State =
  | { phase: 'idle' }
  | { phase: 'locating' }
  | { phase: 'done'; hospitals: Ranked[] }
  | { phase: 'error'; reason: 'denied' | 'unavailable' };

function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

const mapsSearch = (name: string, city: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${city}`)}`;

const txt = (l: Lang, en: string, hi: string, ta: string) => (l === 'hi' ? hi : l === 'ta' ? ta : en);

export function NearestCare({ lang }: { lang: Lang }) {
  const [state, setState] = useState<State>({ phase: 'idle' });
  const t = (en: string, hi: string, ta: string) => txt(lang, en, hi, ta);

  function find() {
    if (!('geolocation' in navigator)) {
      setState({ phase: 'error', reason: 'unavailable' });
      return;
    }
    setState({ phase: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const ranked = GOV_HOSPITALS.map((h) => ({
          ...h,
          km: distanceKm(latitude, longitude, h.lat, h.lon),
        }))
          .sort((a, b) => a.km - b.km)
          .slice(0, 4);
        setState({ phase: 'done', hospitals: ranked });
      },
      (err) => {
        setState({ phase: 'error', reason: err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable' });
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 },
    );
  }

  return (
    <section className="answer-section" aria-live="polite">
      <h2>{t('Nearest government hospital', 'नज़दीकी सरकारी अस्पताल', 'அருகிலுள்ள அரசு மருத்துவமனை')}</h2>
      <p style={{ fontSize: '0.9rem', color: 'var(--ink-3)', marginTop: '-0.2rem' }}>
        {t(
          'The hospital list is inside this app. Your location is used on this device to rank it and is never sent anywhere.',
          'अस्पताल सूची इसी ऐप में है। लोकेशन सिर्फ़ इस डिवाइस पर दूरी नापने के लिए है, कहीं भेजी नहीं जाती।',
          'மருத்துவமனைப் பட்டியல் இந்தச் செயலிக்குள் உள்ளது. இருப்பிடம் இந்தச் சாதனத்தில் தூரம் கணக்கிட மட்டுமே; எங்கும் அனுப்பப்படாது.',
        )}
      </p>

      {(state.phase === 'idle' || state.phase === 'error') && (
        <div className="btn-row" style={{ marginTop: '0.8rem' }}>
          <button className="btn btn--sm btn--danger" type="button" onClick={find}>
            {t('Find a hospital near me', 'मेरे पास अस्पताल खोजें', 'அருகில் மருத்துவமனை தேடு')}
          </button>
          <a className="btn btn--sm" href="tel:112">
            {t('Call 112 now', 'अभी 112 पर कॉल', 'இப்போதே 112')}
          </a>
        </div>
      )}

      {state.phase === 'locating' && (
        <p className="model-note" style={{ marginTop: '0.8rem' }}>
          {t('Waiting for location permission…', 'लोकेशन अनुमति का इंतज़ार…', 'இருப்பிட அனுமதிக்காக காத்திருக்கிறது…')}
        </p>
      )}

      {state.phase === 'error' && (
        <p className="notice" style={{ marginTop: '0.7rem' }}>
          {state.reason === 'denied'
            ? t(
                'Location is off, so the list cannot be ranked. Call 112 and ask for the nearest government hospital — an ambulance will take you.',
                'लोकेशन बंद है, इसलिए दूरी नहीं नापी जा सकती। 112 पर कॉल करें और नज़दीकी सरकारी अस्पताल पूछें — एम्बुलेंस ले जाएगी।',
                'இருப்பிடம் அணைக்கப்பட்டுள்ளது, தூரம் கணக்கிட முடியாது. 112 அழைத்து அருகிலுள்ள அரசு மருத்துவமனையைக் கேளுங்கள் — ஆம்புலன்ஸ் அழைத்துச் செல்லும்.',
              )
            : t(
                'This browser cannot share a location. Call 112, or search the map yourself.',
                'यह ब्राउज़र लोकेशन नहीं दे सकता। 112 पर कॉल करें या मैप में खोजें।',
                'இந்த உலாவி இருப்பிடத்தைப் பகிர முடியாது. 112 அழைக்கவும் அல்லது வரைபடத்தில் தேடவும்.',
              )}
        </p>
      )}

      {state.phase === 'done' && (
        <div style={{ marginTop: '0.9rem' }}>
          {state.hospitals.map((h) => (
            <div className="helpline-item" key={h.id}>
              <span className="num" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {h.km < 1 ? `${Math.round(h.km * 1000)} m` : `${Math.round(h.km)} km`}
              </span>
              <span className="what">
                <strong style={{ color: 'var(--ink)' }}>{h.name}</strong>
                <br />
                {h.city}, {h.state}
              </span>
              <a className="btn btn--sm" href={mapsSearch(h.name, h.city)} target="_blank" rel="noreferrer noopener">
                {t('Directions', 'रास्ता', 'வழி')}
              </a>
            </div>
          ))}
          <p className="model-note" style={{ marginTop: '0.7rem' }}>
            {t(
              'Emergency care cannot be refused because you are transgender (s.3(d)). Ask for the medical officer on duty and for a written record. Distances are straight-line to the hospital campus.',
              'ट्रांसजेंडर होने पर इमरजेंसी इलाज से मना नहीं किया जा सकता (धारा 3(d))। ड्यूटी पर मौजूद मेडिकल अधिकारी से मिलें और लिखित रिकॉर्ड मांगें। दूरी सीधी दूरी है।',
              'டிரான்ஸ் என்பதால் அவசர சிகிச்சையை மறுக்க முடியாது (பிரிவு 3(d)). பணியில் உள்ள மருத்துவ அதிகாரியைச் சந்தித்து எழுத்துப்பூர்வ பதிவு கேளுங்கள். தூரம் நேர்கோட்டுத் தூரம்.',
            )}
          </p>
        </div>
      )}
    </section>
  );
}
