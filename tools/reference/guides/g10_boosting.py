# Guide 10: a gradient-boosting challenger to the frequency GLM, compared by test Gini.
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor

df = pd.read_pickle("fremtpl2_clean.pkl")
train, test = df[~df.test], df[df.test]
cols = ["DrivAge", "VehAge", "VehPower", "BonusMalus", "Density"]
gb = HistGradientBoostingRegressor(loss="poisson", max_iter=200, learning_rate=0.05,
                                   early_stopping=False, random_state=0)
gb.fit(train[cols], train.ClaimNb / train.Exposure, sample_weight=train.Exposure)
rate = gb.predict(test[cols])
order = np.argsort(rate, kind="mergesort")
w, y = test.Exposure.values[order], test.ClaimNb.values[order]
x = np.r_[0, np.cumsum(w) / w.sum()]
c = np.r_[0, np.cumsum(y) / y.sum()]
print("boosting test Gini:", round(1 - np.sum((x[1:] - x[:-1]) * (c[1:] + c[:-1])), 3))
