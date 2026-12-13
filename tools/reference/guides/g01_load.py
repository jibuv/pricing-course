# Guide 1: load freMTPL2, clean it and join claims to policies (one row per policy).
import numpy as np
import pandas as pd
from sklearn.datasets import fetch_openml

freq = fetch_openml(data_id=41214, as_frame=True).frame   # policies
sev = fetch_openml(data_id=41215, as_frame=True).frame    # one row per claim
freq["IDpol"] = freq["IDpol"].astype(int)
freq["VehGas"] = freq["VehGas"].astype(str).str.strip("'")
freq["Area"] = freq["Area"].astype(str).str.strip("'")
freq["Exposure"] = freq["Exposure"].clip(upper=1.0)       # a few rows exceed one year
sev["IDpol"] = sev["IDpol"].astype(int)
sev["Capped"] = sev["ClaimAmount"].clip(upper=100_000)    # large-loss capping

agg = sev.groupby("IDpol").agg(n=("ClaimAmount", "size"), cost=("ClaimAmount", "sum"),
                               capped=("Capped", "sum")).reset_index()
df = freq.merge(agg, on="IDpol", how="left")              # keep policies with no claims!
df[["n", "cost", "capped"]] = df[["n", "cost", "capped"]].fillna(0)
df["ClaimNb"] = df["n"].astype(int).clip(upper=4)         # counts that have costs behind them
df["DrivAgeBand"] = pd.cut(df.DrivAge, [17, 21, 25, 30, 40, 50, 60, 70, 100]).astype(str)
df["VehAgeBand"] = pd.cut(df.VehAge, [-1, 1, 4, 10, 100]).astype(str)
df["BM"] = df.BonusMalus.clip(upper=150)
df["test"] = df.IDpol % 5 == 0                            # a fixed test set: no random draw
df.to_pickle("fremtpl2_clean.pkl")
sev.to_pickle("fremtpl2_claims.pkl")

train = df[~df.test]
print("policies:", len(df), "| train:", len(train), "| test:", int(df.test.sum()))
print("train frequency:", round(train.ClaimNb.sum() / train.Exposure.sum(), 4))
print("train pure premium (capped):", round(train.capped.sum() / train.Exposure.sum(), 2))
