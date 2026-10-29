"""RECONSTRUCTED (28.10.2026) - original toolkit not available in this session.
Zipf alpha = negative OLS slope of log(freq) on log(rank) over ranks 1..1000."""
import math
from collections import Counter

def zipf_stats(tokens, top=1000):
    c = Counter(tokens); f = sorted(c.values(), reverse=True)[:top]
    xs = [math.log(i + 1) for i in range(len(f))]; ys = [math.log(v) for v in f]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return {'alpha': round(-b, 3), 'hapax': sum(1 for v in c.values() if v == 1), 'types': len(c)}
