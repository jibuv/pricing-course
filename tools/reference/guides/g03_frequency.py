# Guide 3: a Poisson frequency GLM with ln(exposure) as the offset.
import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

df = pd.read_pickle("fremtpl2_clean.pkl")
train = df[~df.test]
formula = ("ClaimNb ~ C(DrivAgeBand, Treatment('(40, 50]')) + C(VehAgeBand, Treatment('(4, 10]'))"
           " + C(Area, Treatment('C')) + C(VehGas, Treatment('Regular')) + np.log(BM / 100)")
fm = smf.glm(formula, data=train, family=sm.families.Poisson(), offset=np.log(train.Exposure)).fit()
rel = np.exp(fm.params)
print("base frequency (BM 100, base levels):", round(rel.iloc[0], 4))
for name, value in rel.iloc[1:].items():
    print(f"{name:60s} {value:7.3f}")
