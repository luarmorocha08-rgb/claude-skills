import json, wave, numpy as np
SR = 44100
cfg = json.load(open('events.json'))
D = cfg['duration']
N = int(D * SR)
t = np.arange(N) / SR
out = np.zeros((N, 2))
rng = np.random.default_rng(3)

def env(n, a=0.005, r=0.2):
    x = np.arange(n) / SR
    e = np.minimum(1, x / a) * np.exp(-x / r)
    return e

def add(start, sig, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N: return
    sig = sig[: N - i]
    out[i:i + len(sig), 0] += sig * gain * (1 - pan) ** .5
    out[i:i + len(sig), 1] += sig * gain * (1 + pan) ** .5

def tone(f, dur, r=0.15, a=0.004, harm=(1, .3, .1)):
    n = int(dur * SR); x = np.arange(n) / SR
    s = sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm))
    return s * env(n, a, r)

# --- pads: night (minor, dark) / day (major, bright) / AI section (lift)
def pad(freqs, gain):
    s = np.zeros(N)
    for f in freqs:
        s += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.13 * t)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return s * gain / len(freqs)

day = np.zeros(N)
for a, b in cfg['day']:
    day += np.clip((t - a) / 0.5, 0, 1) * np.clip((b - t) / 0.5, 0, 1)
ai = np.clip((t - 23.4) / 1.0, 0, 1) * np.clip((40.6 - t) / 0.3, 0, 1) * (1 - day)
cta = np.clip((t - 40.6) / 0.3, 0, 1)
night = np.clip(1 - day - ai - cta, 0, 1)
mix = pad([110, 130.81, 164.81], .16) * night + pad([130.81, 164.81, 196.0, 261.6], .15) * day \
    + pad([146.83, 185.0, 220.0, 277.18], .15) * ai + pad([130.81, 196.0, 261.6, 329.6], .17) * cta
# rewind: pitch-falling sweep muting the pad
rw = (t >= 21.0) & (t < 23.3)
mix[rw] *= 0.25
out[:, 0] += mix; out[:, 1] += mix

# soft pulse (kick-ish) in AI + CTA sections for momentum
for k in np.arange(23.6, 45, 0.5):
    n = int(0.25 * SR); x = np.arange(n) / SR
    f = 90 * np.exp(-x * 18) + 45
    add(k, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 14), .28 if k < 40.6 else .38)
# clock ticks at night in act 1
for k in np.arange(0.5, 17.0, 1.0):
    if 17 <= k < 21: continue
    n = int(0.03 * SR); add(k, rng.standard_normal(n) * env(n, .001, .006), .12, .3)

for e in cfg['events']:
    ty, s = e['type'], e['t']
    if ty == 'out':   # send swoosh-up
        n = int(.18 * SR); x = np.arange(n) / SR
        add(s, np.sin(2 * np.pi * np.cumsum(600 + 900 * x / .18) / SR) * env(n, .003, .06), .35, .2)
    elif ty == 'in':  # receive: two-tone
        add(s, tone(880, .25, .08), .3, -.2); add(s + .09, tone(1318.5, .3, .1), .3, -.2)
    elif ty == 'sys':
        add(s, tone(220, .5, .25, harm=(1, .5)), .25)
    elif ty == 'buzz':
        n = int(.7 * SR); x = np.arange(n) / SR
        b = np.sign(np.sin(2 * np.pi * 150 * x)) * (np.sin(2 * np.pi * 6 * x) > 0) * np.exp(-x * 1.5)
        add(s, b, .08)
    elif ty == 'rewind':
        n = int(2.2 * SR); x = np.arange(n) / SR
        f = 1400 * np.exp(-x * 1.2) + 120
        sweep = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + rng.standard_normal(n) * .15
        add(s, sweep * np.minimum(1, x / .1) * np.clip((2.2 - x) / .3, 0, 1), .3)
    elif ty == 'chime':
        for i, f in enumerate([1046.5, 1318.5, 1568.0]):
            add(s + i * .08, tone(f, .8, .35), .22)
    elif ty == 'strike':
        n = int(.35 * SR); x = np.arange(n) / SR
        add(s, rng.standard_normal(n) * env(n, .01, .12) * (0.5 + .5 * np.sin(2 * np.pi * 40 * x)), .3)
    elif ty == 'sad':
        add(s, tone(392, .4, .2, harm=(1, .4)), .22); add(s + .25, tone(311.1, .8, .35, harm=(1, .4)), .22)
    elif ty == 'hit':
        n = int(1.5 * SR); x = np.arange(n) / SR
        add(s, (np.sin(2 * np.pi * 65 * x) * np.exp(-x * 3) + rng.standard_normal(n) * np.exp(-x * 9) * .3), .55)
        for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
            add(s + .05 + i * .06, tone(f, 1.2, .5), .16)
    elif ty == 'cut':
        n = int(.35 * SR); x = np.arange(n) / SR
        add(s - .1, rng.standard_normal(n) * np.minimum(1, x / .2) * np.exp(-x * 8) * .5, .12)

# fade in/out + normalize
fade = np.clip(t / .4, 0, 1) * np.clip((D - t) / .8, 0, 1)
out *= fade[:, None]
out /= max(1e-9, np.abs(out).max()) / 0.85
pcm = (out * 32767).astype(np.int16)
with wave.open('soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', D)
