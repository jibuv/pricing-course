# Guide 6: diagnostics on the test set: a lift table by decile and the Gini coefficient.
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

df = pd.read_pickle("fremtpl2_clean.pkl")
train, test = df[~df.test], df[df.test].copy()
formula = ("ClaimNb ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
           " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular')) + np.log(BM / 100)")
fm = smf.glm(formula, data=train, family=sm.families.Poisson(), offset=np.log(train.Exposure)).fit()
test["pred"] = fm.predict(test, offset=np.log(test.Exposure))
test["rate"] = test.pred / test.Exposure

order = np.argsort(test.rate.values, kind="mergesort")
w, y = test.Exposure.values[order], test.ClaimNb.values[order]
x = np.r_[0, np.cumsum(w) / w.sum()]
c = np.r_[0, np.cumsum(y) / y.sum()]
print("test Gini:", round(1 - np.sum((x[1:] - x[:-1]) * (c[1:] + c[:-1])), 3))

test = test.iloc[order]
test["decile"] = np.minimum((np.cumsum(test.Exposure) / test.Exposure.sum() * 10).astype(int), 9) + 1
lift = test.groupby("decile").agg(actual=("ClaimNb", "sum"), predicted=("pred", "sum"), exposure=("Exposure", "sum"))
lift["A/E"] = lift.actual / lift.predicted
print(lift.round(2).to_string())
