'use client';

import { useRef, useState } from 'react';
import { AnswerView } from '@/components/AnswerView';
import type { Answer, Lang } from '@/lib/types';

const MAX = 2000;

const EXAMPLES: { lang: Lang; label: string; text: string }[] = [
  {
    lang: 'en',
    label: 'Thrown out at 16',
    text: 'My family threw me out because I am trans. I am 16 and I am sitting at a railway station with no money.',
  },
  {
    lang: 'en',
    label: 'Landlord refused',
    text: 'A landlord in Pune refused to rent me a room after he found out I am transgender. He said it would upset other tenants.',
  },
  {
    lang: 'en',
    label: 'Fired from work',
    text: 'I was fired the week my manager found out I am transgender. They called it a performance issue but nothing was ever written down before.',
  },
  {
    lang: 'en',
    label: 'Police station',
    text: 'I went to report a threat and the officer at the station laughed and told me to come back with my parents.',
  },
  {
    lang: 'en',
    label: 'Pictures shared',
    text: 'Someone I met online is threatening to send my private pictures to my family unless I pay him.',
  },
  {
    lang: 'hi',
    label: 'नौकरी से निकाला',
    text: 'मैं ट्रांसजेंडर हूं। कंपनी ने मुझे बिना कारण नौकरी से निकाल दिया और वेतन भी नहीं दिया।',
  },
  {
    lang: 'ta',
    label: 'பிச்சைக்குக் கட்டாயம்',
    text: 'என்னை ஒருவர் பணத்தை எடுத்துக்கொண்டு பிச்சை எடுக்கக் கட்டாயப்படுத்துகிறார். நான் வெளியேற முடியவில்லை.',
  },
];

const T = {
  placeholder: {
    en: 'What is happening? Age, city and who is involved help. Give only what you want to.',
    hi: 'क्या हो रहा है? उम्र, शहर और कौन शामिल है — इससे मदद मिलती है। जितना कहना चाहें उतना ही लिखें।',
    ta: 'என்ன நடக்கிறது? வயது, ஊர், யார் ஈடுபட்டுள்ளனர் என்பது உதவும். விருப்பமானதை மட்டும் சொல்லுங்கள்.',
  },
  send: { en: 'Get my answer', hi: 'उत्तर पाएं', ta: 'பதில் பெறுங்கள்' },
  working: {
    en: 'Reading for danger first, then matching the law.',
    hi: 'पहले खतरा देख रहे हैं, फिर कानून मिला रहे हैं।',
    ta: 'முதலில் ஆபத்தைப் பார்க்கிறது; பிறகு சட்டத்தைப் பொருத்துகிறது.',
  },
  consent: {
    en: 'Let a language model help write the answer. Your text leaves this device for that, with phone numbers, emails and ID numbers masked first.',
    hi: 'भाषा मॉडल को उत्तर लिखने दें। इसके लिए आपका पाठ डिवाइस से बाहर जाएगा, फोन नंबर, ईमेल और आईडी नंबर पहले छिपाकर।',
    ta: 'பதிலை எழுத மொழி மாதிரியை அனுமதிக்கவும். அதற்காக உங்கள் உரை சாதனத்தை விட்டு வெளியேறும்; தொலைபேசி எண், மின்னஞ்சல், அடையாள எண்கள் முதலில் மறைக்கப்படும்.',
  },
  noModel: {
    en: 'No language model is configured here, so the answer is composed from the verified corpus alone. Nothing you type leaves this server.',
    hi: 'यहां कोई भाषा मॉडल सेट नहीं है, इसलिए उत्तर केवल सत्यापित संग्रह से बनता है। आपका लिखा कुछ भी बाहर नहीं जाता।',
    ta: 'இங்கு மொழி மாதிரி அமைக்கப்படவில்லை; எனவே பதில் சரிபார்க்கப்பட்ட தொகுப்பிலிருந்து மட்டுமே உருவாகும். நீங்கள் எழுதுவது வெளியே செல்லாது.',
  },
  error: {
    en: 'That did not go through. If you are in danger, call 112 now. Otherwise try once more.',
    hi: 'यह पूरा नहीं हुआ। खतरे में हैं तो अभी 112 पर कॉल करें। वरना एक बार फिर कोशिश करें।',
    ta: 'இது நிறைவடையவில்லை. ஆபத்தில் இருந்தால் இப்போதே 112 அழைக்கவும். இல்லையெனில் மீண்டும் முயலுங்கள்.',
  },
  empty: {
    en: 'Write a sentence or two first — even “my landlord said no” is enough to start.',
    hi: 'पहले एक-दो वाक्य लिखें — “मकान मालिक ने मना किया” भी शुरुआत के लिए काफी है।',
    ta: 'முதலில் ஒன்றிரண்டு வாக்கியங்கள் எழுதுங்கள் — “வீட்டு உரிமையாளர் மறுத்தார்” போதும்.',
  },
  startOver: { en: 'Start over', hi: 'फिर से शुरू करें', ta: 'மீண்டும் தொடங்கு' },
  hint: {
    en: 'Ctrl + Enter sends it. Reports are not stored.',
    hi: 'Ctrl + Enter से भेजें। लिखा हुआ सहेजा नहीं जाता।',
    ta: 'Ctrl + Enter அனுப்பும். எழுதியது சேமிக்கப்படாது.',
  },
} as const;

const pick = (m: Record<Lang, string>, lang: Lang) => m[lang];

export function AskClient({ modelAvailable }: { modelAvailable: boolean }) {
  const [text, setText] = useState('');
  const [lang, setLang] = useState<Lang>('en');
  const [useModel, setUseModel] = useState(modelAvailable);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rated, setRated] = useState<string | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  async function submit() {
    if (text.trim().length < 3) {
      setError(pick(T.empty, lang));
      return;
    }
    setBusy(true);
    setError(null);
    setRated(null);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text, lang, useModel }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      setAnswer((await res.json()) as Answer);
    } catch {
      setError(pick(T.error, lang));
    } finally {
      setBusy(false);
    }
  }

  async function rate(rating: string) {
    setRated(rating);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          rating,
          topic: answer?.noticed.length ? undefined : 'none',
          lang,
          flags: answer?.flags.map((f) => f.code) ?? [],
        }),
      });
    } catch {
      /* a failed rating must not disturb the person reading the answer */
    }
  }

  function reset() {
    setAnswer(null);
    setText('');
    setError(null);
    setRated(null);
    field.current?.focus();
  }

  const nearLimit = text.length > MAX * 0.85;

  return (
    <div>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label className="sr-only" htmlFor="situation">
          Describe your situation
        </label>
        <textarea
          ref={field}
          id="situation"
          value={text}
          maxLength={MAX}
          placeholder={pick(T.placeholder, lang)}
          aria-describedby="situation-meta"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void submit();
            }
          }}
        />

        <div className="ask-meter" id="situation-meta">
          <span className={`count${nearLimit ? ' is-near' : ''}`} aria-live="off">
            {text.length} / {MAX}
          </span>
          <span className="hint">{pick(T.hint, lang)}</span>
        </div>

        <div className="ask-actions">
          <div className="lang-picker" role="radiogroup" aria-label="Answer language">
            {(['en', 'hi', 'ta'] as Lang[]).map((code) => (
              <label key={code}>
                <input
                  type="radio"
                  name="lang"
                  value={code}
                  checked={lang === code}
                  onChange={() => setLang(code)}
                />
                <span>{code === 'en' ? 'English' : code === 'hi' ? 'हिंदी' : 'தமிழ்'}</span>
              </label>
            ))}
          </div>
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? pick(T.working, lang) : pick(T.send, lang)}
          </button>
        </div>

        {busy && (
          <div className="work" role="status" aria-live="polite">
            <span className="work-rule" />
            <span className="work-text">{pick(T.working, lang)}</span>
          </div>
        )}

        <label className="consent">
          <input
            type="checkbox"
            checked={useModel}
            disabled={!modelAvailable}
            onChange={(e) => setUseModel(e.target.checked)}
          />
          <span>{modelAvailable ? pick(T.consent, lang) : pick(T.noModel, lang)}</span>
        </label>
      </form>

      <div className="chips">
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            className="chip"
            type="button"
            onClick={() => {
              setText(ex.text);
              setLang(ex.lang);
              field.current?.focus();
            }}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="notice" style={{ marginTop: '1rem', borderColor: 'var(--stamp)' }}>
          {error}
        </p>
      )}

      {answer && (
        <>
          <AnswerView answer={answer} onRate={rate} rated={rated} />
          <div className="btn-row" style={{ marginTop: '0.4rem' }}>
            <button className="btn btn--sm" type="button" onClick={reset}>
              {pick(T.startOver, lang)}
            </button>
            <a className="btn btn--sm" href="/rights">
              {lang === 'hi' ? 'स्थिति से पढ़ें' : lang === 'ta' ? 'நிலைமை வாரியாகப் படிக்க' : 'Read by situation instead'}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
