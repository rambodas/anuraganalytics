"""One feed request. Python 3 with numpy and scikit-learn.

Run: python feed-ranking.py
All history is simulated. No network, accounts or external data required.
This is a learning exercise, not LinkedIn's model or a performance benchmark.
"""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss

rng = np.random.default_rng(42)

# Each row is an assigned card. The sandbox randomises position among eligible
# posts and assumes position has the same log-odds effect on every post.
# The history rate below is known before serving. Save OR comment counts once.
n = 30000
rate = rng.uniform(0.03, 0.28, n)
close = rng.binomial(1, 0.2, n)
intent = rng.binomial(1, 0.25, n)
fresh = rng.binomial(1, 0.4, n)
position = rng.integers(1, 6, n)
X = np.column_stack([np.log(rate / (1 - rate)), close, intent, fresh, position - 1])
# Simulate outcomes from a known process so you can see what a model recovers.
logit = -0.45 + X @ np.array([0.9, 0.55, 0.85, 0.20, -0.32])
y = rng.binomial(1, 1 / (1 + np.exp(-logit)))

# Treat the rows as chronological, with labels settled before model fitting.
cut = 24000
model = LogisticRegression(max_iter=500, tol=1e-8).fit(X[:cut], y[:cut])
print("Intercept and coefficients", model.intercept_, model.coef_)
print("Later rows, log loss (lower is better)")
print("Historical rate only", round(log_loss(y[cut:], rate[cut:]), 4))
print("Fitted model", round(log_loss(y[cut:], model.predict_proba(X[cut:])), 4))

# This morning's eight candidates. Same rates and attributes as the SQL case.
# id: (author, topic, prior rate, close tie, recent intent match, under 6 hours)
posts = {
    "A": ("Neha", "jobs", .12, 1, 1, 1),
    "B": ("Kabir", "SQL", .20, 0, 0, 1),
    "C": ("Meera", "experiments", .14, 0, 0, 1),
    "D": ("Dev", "SQL", .15, 0, 0, 0),
    "E": ("Kabir", "SQL", .20, 0, 0, 0),
    "F": ("Data Circle", "meetups", .10, 0, 0, 1),
    "G": ("Zoya", "operations", .10, 0, 0, 0),
    "H": ("Adi", "routines", .05, 0, 0, 1),
}


def predict(card, slot=1, match=None):
    _, _, p, tie, recent, new = posts[card]
    row = [np.log(p / (1 - p)), tie, recent if match is None else match, new, slot - 1]
    return model.predict_proba([row])[0, 1]


def arrange(order):
    # Greedy policy. If no eligible candidate fits, get more candidates.
    # Do not relax privacy, safety or blocking constraints.
    chosen, authors = [], set()
    while len(chosen) < 5:
        for card in order:
            author, topic = posts[card][:2]
            if author in authors or (chosen and topic == posts[chosen[-1]][1]):
                continue
            chosen.append(card)
            authors.add(author)
            break
        else:
            break
    return chosen


order = sorted(posts, key=lambda card: (-predict(card), card))
for card in order:
    print(card, f"{predict(card):.1%}")
print("A without the recent intent match", f"{predict('A', match=0):.1%}")
print("Greedy result", arrange(order))
print("One discovery draw", arrange(order)[:4] + ["G"])
