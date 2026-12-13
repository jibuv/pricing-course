# Guide 2: is a Poisson plausible? Compare the mean and variance of claim counts.
import numpy as np
import pandas as pd

df = pd.read_pickle("fremtpl2_clean.pkl")
full = df[df.Exposure == 1.0]                             # full-year policies only, so exposure is equal
print("full-year policies:", len(full))
print("mean claims:", round(full.ClaimNb.mean(), 4), "| variance:", round(full.ClaimNb.var(), 4))
print("variance / mean:", round(full.ClaimNb.var() / full.ClaimNb.mean(), 3))
print(full.ClaimNb.value_counts().sort_index().to_string())
